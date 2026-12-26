import { useCustomize } from "@/customization/customize-prefs";
import { useSite } from "../../../site-context";
import { codeLabel, currencyLabel } from "@/customization/regions/currencies";

/** The currency of the country picked in Preferences, or the owner's starting currency until one is picked: { currency: "INR", curSymbol: "₹" }. */
export function useCurrency() {
  const { prefs } = useCustomize();
  const start = useSite().currency;
  const { code, symbol } = prefs.regionAuto && start !== "auto" ? codeLabel(start) : currencyLabel(prefs.region);
  return { currency: code, curSymbol: symbol };
}
