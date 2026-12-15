import type {
  NutritionValue,
  ProductNutritionProps,
} from "@/types/product/product-nutrition";

// Проверяем отсутствие значения или нулевую пищевую ценность
const isZero = (val: NutritionValue) => {
  if (val === null || val === undefined || val === "") return true;
  return Number(val) === 0 || Number.isNaN(Number(val));
};

const displayValue = (val: NutritionValue) => (isZero(val) ? "~" : val);

const ProductNutritionTable = ({
  product,
  size,
  translations,
}: ProductNutritionProps) => {
  const { energy, calories, proteins, fats, carbohydrates } = product;
  const {
    weightVolume,
    grams,
    nutritionalValue,
    units,
    energy: energyLabel,
    kj,
    calories: caloriesLabel,
    kcal,
    proteins: proteinsLabel,
    fats: fatsLabel,
    carbohydrates: carbohydratesLabel,
  } = translations;

  return (
    <>
      <div className="product-section__info-size">
        <p>
          {weightVolume}{" "}
          <span>{isZero(size) ? `~${grams}` : `${size}${grams}`}</span>
        </p>
      </div>
      <div className="product-section__info-nutritional-values">
        <table>
          <thead>
            <tr>
              <th>{nutritionalValue}</th>
              <th>{units}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{energyLabel}</td>
              <td>
                <span>{displayValue(energy)}</span>
                {kj}
              </td>
            </tr>
            <tr>
              <td>{caloriesLabel}</td>
              <td>
                <span>{displayValue(calories)}</span>
                {kcal}
              </td>
            </tr>
            <tr>
              <td>{proteinsLabel}</td>
              <td>
                <span>{displayValue(proteins)}</span>
                {grams}
              </td>
            </tr>
            <tr>
              <td>{fatsLabel}</td>
              <td>
                <span>{displayValue(fats)}</span>
                {grams}
              </td>
            </tr>
            <tr>
              <td>{carbohydratesLabel}</td>
              <td>
                <span>{displayValue(carbohydrates)}</span>
                {grams}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default ProductNutritionTable;
