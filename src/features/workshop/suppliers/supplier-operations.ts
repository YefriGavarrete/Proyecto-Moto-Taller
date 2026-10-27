import {
  emailValue,
  optionalText,
  requiredText,
  type FormValues,
  type Supplier,
} from '../shared/workshop-model.ts'

export function createSupplier(values: FormValues, id: string): Supplier {
  return {
    id,
    company: requiredText(values, 'company', 'Empresa'),
    contact: requiredText(values, 'contact', 'Contacto'),
    phone: requiredText(values, 'phone', 'Teléfono'),
    email: emailValue(values),
    notes: optionalText(values, 'notes'),
    status: 'Activo',
  }
}
