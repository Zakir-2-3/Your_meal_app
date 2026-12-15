import { AppThunk, persistor } from "@/store/store";
import { hydrateMeta, setMetaSynced } from "@/store/slices/productMetaSlice";

import { MetaSyncSource } from "@/types/user/sync";

export const syncUserMetaIfAuth = (): AppThunk<
  Promise<{ favorites: string[]; ratings: Record<string, number> } | null>
> => {
  return async (dispatch, getState) => {
    const { isAuth, email } = getState().user;
    const {
      metaSynced,
      ratings: localRatings,
      favorites: localFavorites,
    } = getState().productMeta;

    if (!isAuth || !email || metaSynced) return null;

    try {
      const res = await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Sync failed: ${res.status} ${errorText}`);
      }

      const payload = await res.json();

      const serverFavorites: string[] = Array.isArray(payload.favorites)
        ? payload.favorites
        : [];
      const serverRatings: Record<string, number> =
        payload.ratings && typeof payload.ratings === "object"
          ? payload.ratings
          : {};

      let finalFavorites = serverFavorites;
      let finalRatings = serverRatings;
      let source: MetaSyncSource = "server";

      if (
        serverFavorites.length === 0 &&
        Object.keys(serverRatings).length === 0
      ) {
        finalFavorites = localFavorites;
        finalRatings = localRatings;
        source = "local";
      } else if (Object.keys(serverRatings).length > 0) {
        finalRatings = serverRatings;
        finalFavorites =
          serverFavorites.length > 0 ? serverFavorites : localFavorites;
        source = "server-ratings-priority";
      } else if (serverFavorites.length === 0 && localFavorites.length > 0) {
        finalFavorites = localFavorites;
        finalRatings = localRatings;
        source = "local-favorites";
      } else {
        finalFavorites = serverFavorites;
        finalRatings = serverRatings;
        source = "server-default";
      }

      if (source === "local" || source === "local-favorites") {
        await fetch("/api/user/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            favorites: finalFavorites,
            ratings: finalRatings,
          }),
        });
      }

      dispatch(
        hydrateMeta({
          favorites: finalFavorites,
          ratings: finalRatings,
        }),
      );

      try {
        await persistor.flush();
      } catch (e) {
        console.error("Error saving in persist:", e);
        throw e;
      }

      return { favorites: finalFavorites, ratings: finalRatings };
    } catch (error) {
      console.error("Sync failed:", error);
      dispatch(setMetaSynced(true));

      try {
        await persistor.flush();
      } catch (flushError) {
        console.error("Error saving to persist storage:", flushError);
      }

      return null;
    }
  };
};
