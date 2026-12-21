// The presentation has its own naming. Keep product IDs and saved selections stable.
import {PRODUCTS} from './products.js?v=20261214-v13';
for (const product of PRODUCTS) {
  const oldName=product.name;
  product.short={phone:'mPhone',book:'mBook',buds:'mBuds'}[product.id]??product.short;
  product.name='Меридиам '+product.short;
  product.included=product.included.map(item=>item===oldName?product.name:item);
  if(product.id==='phone')product.tag='Будь всегда на связи.';
}
