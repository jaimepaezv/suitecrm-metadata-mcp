import { normalizeModule, normalizeField } from '../../src/suitecrm/normalizers.js';

describe('SuiteCRM Normalizers', () => {
  test('should normalize raw module metadata correctly', () => {
    const raw = {
      id: '123',
      module_name: 'Accounts',
      name: 'Account List',
      label: 'Cuentas',
      singular_label: 'Cuenta',
      viewable: true,
      creatable: true
    };

    const normalized = normalizeModule(raw);
    expect(normalized.moduleName).toBe('Accounts');
    expect(normalized.title).toBe('Account List');
    expect(normalized.isAvailable).toBe(true);
    expect(normalized.raw).toEqual(raw);
  });

  test('should normalize raw field metadata correctly', () => {
    const raw = {
      name: 'billing_address_city',
      vname: 'LBL_BILLING_ADDRESS_CITY',
      type: 'varchar',
      dbType: 'varchar',
      required: true,
      options: ['Option 1', 'Option 2']
    };

    const normalized = normalizeField('Accounts', raw);
    expect(normalized.fieldName).toBe('billing_address_city');
    expect(normalized.label).toBe('LBL_BILLING_ADDRESS_CITY');
    expect(normalized.type).toBe('varchar');
    expect(normalized.required).toBe(true);
    expect(normalized.options).toHaveLength(2);
    expect(normalized.options?.[0]).toEqual({ value: 'Option 1', label: 'Option 1' });
  });

  test('should handle object options', () => {
    const raw = {
      name: 'account_type',
      vname: 'LBL_ACCOUNT_TYPE',
      type: 'enum',
      options: {
        'Analyst': 'Analyst Label',
        'Competitor': 'Competitor Label'
      }
    };

    const normalized = normalizeField('Accounts', raw);
    expect(normalized.options).toHaveLength(2);
    expect(normalized.options).toContainEqual({ value: 'Analyst', label: 'Analyst Label' });
  });

  test('should handle string references to global dropdowns explicitly', () => {
    const raw = {
      name: 'industry',
      vname: 'LBL_INDUSTRY',
      type: 'enum',
      options: 'industry_dom'
    };

    const normalized = normalizeField('Accounts', raw);
    expect(normalized.options).toBeUndefined();
    expect(normalized.unresolvedDropdownKey).toBe('industry_dom');
  });
});
