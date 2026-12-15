import { CartItem } from "@/types/product/item";

export interface PostJsonOptions {
  keepalive?: boolean;
  retries?: number;
}

export interface UpdateUserPayload {
  email: string;
  name?: string;
  avatar?: string;
  cart?: CartItem[];
  promoCodes?:
    | string[]
    | {
        activated?: string[];
        customAvailable?: string[];
      };
  balance?: number;
  city?: string;
  ratings?: Record<string, number>;
  favorites?: string[];
}
