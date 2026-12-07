export function SupplierDetailsFields({ details }) {
  return <>
    <label>Business name<input name="businessName" autoComplete="organization" maxLength={120} defaultValue={details?.businessName} required /></label>
    <label>Business phone<input name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={details?.phone} required /></label>
    <label>Business address<textarea name="businessAddress" autoComplete="street-address" rows="2" maxLength={500} defaultValue={details?.businessAddress} required /></label>
    <label>Products you plan to sell<textarea name="productsOffered" rows="3" maxLength={1500} defaultValue={details?.productsOffered} required /></label>
  </>;
}
