import {
  emailValue,
  identifierKey,
  optionalText,
  requiredText,
  type CatalogState,
  type Customer,
  type FormValues,
} from '../shared/workshop-model.ts'

export function createCustomer(
  records: CatalogState,
  values: FormValues,
  id: string,
): Customer {
  const identity = requiredText(values, 'identity', 'Identidad')
  if (!identifierKey(identity)) throw new Error('Escribe una identidad válida.')
  if (
    records.clientes.some(
      (customer) => identifierKey(customer.identity) === identifierKey(identity),
    )
  ) {
    throw new Error('Esa identidad ya está registrada. Revisa los datos del cliente.')
  }
  return {
    id,
    identity,
    name: requiredText(values, 'name', 'Nombre completo'),
    phone: requiredText(values, 'phone', 'Teléfono'),
    email: emailValue(values),
    address: optionalText(values, 'address'),
    lastVisit: null,
  }
}
