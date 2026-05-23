export type Servicio = 'O3energy' | 'emsolar' | 'Onetelecom'

export type TipoCliente = 'empresa' | 'autonomo' | 'particular'

export type EstadoEmpresa =
  | 'prospecto'
  | 'contactado'
  | 'propuesta'
  | 'negociando'
  | 'cliente_activo'
  | 'perdido'
  | 'pausado'

export type TipoActividad =
  | 'llamada'
  | 'email'
  | 'reunion'
  | 'propuesta'
  | 'contrato'
  | 'nota'

export interface Empresa {
  id: string
  tipo: TipoCliente
  nombre: string
  cif: string | null
  telefono: string | null
  email: string | null
  direccion: string | null
  web: string | null
  sector: string | null
  servicios: Servicio[]
  estado: EstadoEmpresa
  valorEstimado: number | null
  proximaAccion: string | null
  fechaProximaAccion: string | null
  notas: string | null
  createdAt: string
  updatedAt: string
  contactos?: Contacto[]
  actividades?: Actividad[]
}

export interface Contacto {
  id: string
  empresaId: string
  nombre: string
  cargo: string | null
  telefono: string | null
  email: string | null
  esPrincipal: boolean
  notas: string | null
  createdAt: string
}

export interface Actividad {
  id: string
  empresaId: string
  tipo: TipoActividad
  descripcion: string
  fecha: string
  createdAt: string
}

export const TIPOS_CLIENTE: { value: TipoCliente; label: string }[] = [
  { value: 'empresa', label: 'Empresa' },
  { value: 'autonomo', label: 'Autónomo' },
  { value: 'particular', label: 'Particular' },
]

export const SERVICIOS: Servicio[] = ['O3energy', 'emsolar', 'Onetelecom']

export const ESTADOS: EstadoEmpresa[] = [
  'prospecto',
  'contactado',
  'propuesta',
  'negociando',
  'cliente_activo',
  'perdido',
  'pausado',
]

export const TIPOS_ACTIVIDAD: TipoActividad[] = [
  'llamada',
  'email',
  'reunion',
  'propuesta',
  'contrato',
  'nota',
]
