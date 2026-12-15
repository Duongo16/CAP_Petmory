/** Ba chinh sach cua hang ma chan trang phai dan toi (muc 1.6.5 cua bao cao). */
export type PolicyTopic = 'returns' | 'privacy' | 'shipping';

export interface PolicyEntry {
  topic: PolicyTopic;
  nameKey: string;
  icon: string;
  /** Tung dieu cua chinh sach, theo thu tu hien. */
  itemKeys: string[];
}

export const POLICIES: PolicyEntry[] = [
  {
    topic: 'returns',
    nameKey: 'POLICY.RETURNS.NAME',
    icon: 'rotate',
    itemKeys: [
      'POLICY.RETURNS.ITEMS.1',
      'POLICY.RETURNS.ITEMS.2',
      'POLICY.RETURNS.ITEMS.3',
      'POLICY.RETURNS.ITEMS.4',
      'POLICY.RETURNS.ITEMS.5',
    ],
  },
  {
    topic: 'privacy',
    nameKey: 'POLICY.PRIVACY.NAME',
    icon: 'shield',
    itemKeys: [
      'POLICY.PRIVACY.ITEMS.1',
      'POLICY.PRIVACY.ITEMS.2',
      'POLICY.PRIVACY.ITEMS.3',
      'POLICY.PRIVACY.ITEMS.4',
      'POLICY.PRIVACY.ITEMS.5',
    ],
  },
  {
    topic: 'shipping',
    nameKey: 'POLICY.SHIPPING.NAME',
    icon: 'truck',
    itemKeys: [
      'POLICY.SHIPPING.ITEMS.1',
      'POLICY.SHIPPING.ITEMS.2',
      'POLICY.SHIPPING.ITEMS.3',
      'POLICY.SHIPPING.ITEMS.4',
    ],
  },
];
