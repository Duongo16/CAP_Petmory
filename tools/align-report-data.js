/**
 * Dong bo du lieu tren CSDL voi bao cao cuoi ky (ban so sanh web va bao cao ngay 18/11/2026).
 *
 * - Gia tranh len chọc noi PT-03: 1,2 / 1,45 / 1,8 trieu.
 * - Gia charm: Level 1 va Level 2 la 340k, Level 3 la 350k.
 * - Chat lieu: bo "vai tai che", ghi len Merino, khung go, mat mica.
 * - Charm G-CHARM-01 la cho Bull Phap chu khong phai Pug (trung ten voi G-CHARM-02).
 * - "Thiep viet tay" doi thanh Story Card; phi ship ghi "ho tro mot phan".
 * - Tro ly: them buoc duyet anh thanh pham vao cau tra loi quy trinh dat hang.
 *
 * Chi doi nhung truong dang khac gia tri dich, nen chay lai nhieu lan van an toan.
 * Run: node tools/align-report-data.js          (chay thu, chi in ra se doi gi)
 *      node tools/align-report-data.js write    (ghi that)
 * Doc MONGODB_URI tu bien moi truong, hoac tu .env o thu muc nay hay thu muc cha.
 */
const fs = require('fs');
const path = require('path');
const { MongoClient, Decimal128 } = require('mongodb');

const FRAME_PRICE = { 'POR-S': '1200000', 'POR-M': '1450000', 'POR-L': '1800000' };
const CHARM_PRICE_BY_LEVEL = { 'level 1': '340000', 'level 2': '340000', 'level 3': '350000' };

const MATERIAL = {
  'PT-01': 'Len Merino',
  'PT-02': 'Len Merino',
  'PT-03': 'Len Merino, khung gỗ, mặt mica',
  'PT-04': 'Len Merino',
  'PT-05': 'Len Merino, gỗ và kính',
};

const GOODS_NAME = { 'G-CHARM-01': 'Charm-chó Bull Pháp' };

const PACKAGING_DESCRIPTION = { 'BOX-GIFT': 'Hộp cứng nắp nam châm, kèm Story Card.' };

const SHIP_OLD = [
  'Phí vận chuyển do đơn vị giao hàng thu khi giao, không nằm trong số tiền thanh toán trên web.',
  'Phí vận chuyển do đơn vị giao hàng thu trực tiếp khi giao, không tính vào số tiền thanh toán trên web.',
];
const SHIP_NEW = 'PETMORY hỗ trợ một phần phí ship, phần còn lại do đơn vị giao hàng thu khi giao và không nằm trong số tiền thanh toán trên web.';

const PROCESS_OLD = '4. Thanh toán bằng mã QR, xưởng bắt đầu làm ngay khi nhận đủ tiền.';
const PROCESS_NEW = [
  PROCESS_OLD,
  '5. Làm xong, xưởng gửi ảnh thành phẩm để bạn duyệt, được sửa miễn phí một lần.',
  '6. Bạn duyệt xong, xưởng mới đóng khung và giao hàng.',
].join('\n');

function readUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  for (const dir of [path.join(__dirname, '..'), path.join(__dirname, '..', '..')]) {
    const file = path.join(dir, '.env');
    if (!fs.existsSync(file)) continue;
    const hit = fs.readFileSync(file, 'utf8').match(/^MONGODB_URI=(.*)$/m);
    if (hit) return hit[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

const money = (value) => (value == null ? '' : value.toString());

async function run() {
  const write = process.argv[2] === 'write';
  const uri = readUri();
  if (!uri) throw new Error('Khong tim thay MONGODB_URI');
  const client = await MongoClient.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = client.db();
  console.log(`CSDL: ${db.databaseName}${uri.includes('mongodb.net') ? ' (Atlas)' : ''}`);
  const plan = [];

  for (const product of await db.collection('product_types').find().toArray()) {
    const set = {};
    const material = MATERIAL[product.code];
    if (material && product.material !== material) {
      set.material = material;
      plan.push(`${product.code} chat lieu: "${product.material}" -> "${material}"`);
    }
    product.sizes.forEach((size, i) => {
      const price = FRAME_PRICE[size.code];
      if (price && money(size.price) !== price) {
        set[`sizes.${i}.price`] = Decimal128.fromString(price);
        plan.push(`${product.code}/${size.code} gia: ${money(size.price)} -> ${price}`);
      }
    });
    if (Object.keys(set).length) plan.push({ collection: 'product_types', id: product._id, set });
  }

  const charms = await db.collection('goods').find({ code: /^G-CHARM/, enabled: true }).toArray();
  for (const good of charms) {
    const set = {};
    const name = GOODS_NAME[good.code];
    if (name && good.name !== name) {
      set.name = name;
      plan.push(`${good.code} ten: "${good.name}" -> "${name}"`);
    }
    (good.variant || []).forEach((variant, i) => {
      const level = String(variant.optionValues?.[0] || '').trim().toLowerCase();
      const price = CHARM_PRICE_BY_LEVEL[level];
      if (!price) {
        plan.push(`${good.code}/${variant.sku} BO QUA: khong nhan ra muc "${level}"`);
        return;
      }
      if (money(variant.price) !== price) {
        set[`variant.${i}.price`] = Decimal128.fromString(price);
        plan.push(`${good.code}/${variant.sku} (${variant.optionValues.join(' / ')}) gia: ${money(variant.price)} -> ${price}`);
      }
    });
    if (Object.keys(set).length) plan.push({ collection: 'goods', id: good._id, set });
  }

  for (const option of await db.collection('packaging_options').find().toArray()) {
    const description = PACKAGING_DESCRIPTION[option.code];
    if (description && option.description !== description) {
      plan.push(`${option.code} mo ta: "${option.description}" -> "${description}"`);
      plan.push({ collection: 'packaging_options', id: option._id, set: { description } });
    }
  }

  for (const entry of await db.collection('assistant_knowledge').find().toArray()) {
    let answer = entry.answer || '';
    for (const old of SHIP_OLD) answer = answer.replace(old, SHIP_NEW);
    if (answer.includes(PROCESS_OLD) && !answer.includes('duyệt')) answer = answer.replace(PROCESS_OLD, PROCESS_NEW);
    if (answer !== entry.answer) {
      plan.push(`Tro ly ${entry.code} cau tra loi:\n      ${answer.replace(/\n/g, '\n      ')}`);
      plan.push({ collection: 'assistant_knowledge', id: entry._id, set: { answer } });
    }
  }

  const writes = plan.filter((step) => typeof step !== 'string');
  for (const step of plan) if (typeof step === 'string') console.log(`  - ${step}`);
  console.log(`${writes.length} ban ghi can doi.`);

  if (!write) {
    console.log('Chay thu, chua ghi. Them tham so write de ghi that.');
  } else {
    for (const step of writes) {
      const res = await db.collection(step.collection).updateOne(
        { _id: step.id },
        { $set: { ...step.set, updatedAt: new Date() } },
      );
      console.log(`  ${step.collection} ${step.id}: ${res.modifiedCount} ban ghi da doi`);
    }
  }
  await client.close();
}

run().catch((e) => {
  console.error('Loi:', e.message);
  process.exit(1);
});
