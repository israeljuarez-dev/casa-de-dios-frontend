# Casa de Dios — Frontend

Sistema de gestión para la iglesia Casa de Dios (discípulos, células, inventario, encuentros/retiros). Uso exclusivo de los dos pastores.

## Stack

- Angular 22, standalone components, sin NgModules
- TypeScript 6.0, tipado estricto, prohibido `any`
- Tailwind CSS 4.3 (`@tailwindcss/postcss`)
- Vitest para tests (no Jasmine/Karma)
- Prettier + ESLint

## Alias de rutas (tsconfig.json)

Usa siempre alias, nunca `../../../`:

```
@core/*      → src/app/core/*
@modules/*   → src/app/modules/*
@shared/*    → src/app/shared/*
@features/*  → src/app/features/*
@layout/*    → src/app/layout/*
```

Imports con más de 3 valores, en varias líneas:

```typescript
import {
  Service,
  computed,
  inject,
  signal
} from '@angular/core';
```

## Reglas de componentes

- Standalone siempre. Cada componente declara sus imports en el decorador. Prohibido declarar componentes dentro de módulos o usar NgModule.
- Siempre 4 archivos: `.ts`, `.html`, `.css`, `.spec.ts`. Nunca template o estilos inline.
- Siempre `changeDetection: ChangeDetectionStrategy.OnPush`.
- Inputs/outputs: solo `input()`, `output()`, `model()`. Prohibidos `@Input()` y `@Output()`.
- Estado local 100% con signals (`signal`, `computed`, `effect`). Nada de propiedades sueltas o RxJS para estado local.
- Control flow moderno siempre: `@if`, `@else if`, `@else`, `@for`, `@switch`/`@case`/`@default`. Prohibidas `*ngIf`, `*ngFor`, `*ngSwitch`. Todo `@for` lleva `track`.
- Para listas con estados (carga/error/vacío/listo), usar un `computed` tipo máquina de estados y `@switch` en el template:

```typescript
type ListViewState = 'error' | 'initialLoading' | 'empty' | 'ready';

viewState = computed<ListViewState>(() => {
  if (this.error()) return 'error';
  if (this.isLoading() && this.items().length === 0) return 'initialLoading';
  if (this.items().length === 0) return 'empty';
  return 'ready';
});
```

- Formularios simples: `ngModel` + signals por campo. Prohibido Reactive Forms (`FormBuilder`, `FormControl`, `FormGroup`, `ReactiveFormsModule`). Validaciones complejas van en un servicio de validación dedicado.
- Antes de crear un componente nuevo, revisar si ya existe algo reutilizable en `shared/components/` (`app-select`, `app-confirm-dialog`, `app-date-picker`, `app-phone-input`, `app-toast-container`) o un pipe en el módulo correspondiente.

## Servicios

- Decorador `@Service()`, nunca `@Injectable()`.
- Inyección siempre con `inject()`, nunca por constructor.
- Tres tipos de servicio, uno no reemplaza a otro:
  1. **API** (`*-api.service.ts`): solo `HttpClient`/`httpResource`, sin lógica de negocio. Un método por operación HTTP.
  2. **Negocio** (`*.service.ts`): consume el servicio API, mantiene signals privados de estado (filtros, selección, paginación) y expone solo `computed` de solo lectura.
  3. **Transversal/core**: autenticación, config, tokens. Singleton a nivel raíz.
- GET con `httpResource`; POST/PUT/DELETE con `HttpClient` + `.subscribe()`.
- Patrón de filtros de listado:

```typescript
private searchCriteria = signal<XSearchCriteria>({ page: 0, size: 10, sortField: '...', sortDirection: 'ASC' });

updateFilters(filters: Partial<XSearchCriteria>): void {
  this.searchCriteria.update((current) => ({ ...current, ...filters, page: 0 }));
}
```

- Las URLs del backend se centralizan en `core/config/api-endpoints.config.ts` (`ApiEndpoints`). Nunca strings hardcodeados en los servicios.

## Orden dentro de la clase

1. Dependencias inyectadas (`inject()`)
2. Inputs (`input()`)
3. Outputs (`output()`)
4. Model (`model()`)
5. Constantes/datos estáticos de la clase
6. Signals de estado local (privados si son internos, públicos solo si deben exponerse)
7. Computed (derivados de los signals anteriores)
8. Constructor (solo si hay `effect()`)
9. Métodos públicos
10. Métodos privados, al final

## Tipos

- Organizados por módulo de negocio, nunca en un archivo global.
- Separar siempre: `types/*-request.types.ts`, `types/*-response.types.ts`, `enums/*.enums.ts`.
- Prohibido mezclar request y response en el mismo archivo.

## Tailwind

- Todos los colores en `@theme` (`src/styles.css`) están en notación `rgba(...)`. Prohibido hex, rgb sin alfa, y colores arbitrarios (`bg-[#...]`) o colores por defecto de Tailwind fuera de la paleta del proyecto.
- Paleta ya definida: `primary`, `secondary`, `background`, `surface-container-*`, `on-surface`, `on-surface-variant`, `outline`, `outline-variant`, `error`, `error-soft`, `success-soft`, `warning`, `info`, `school`. Usar estas, no inventar nuevas sin agregarlas al `@theme` primero.
- Orden de clases en cada elemento: layout (flex/grid/position) → dimensiones (width/height) → espaciado (padding/margin/gap) → colores y bordes → border-radius y sombras → estados y transiciones (hover/active/transition).
- Indentación correcta y legible en el HTML.

## Errores de API

- Cada servicio que hace llamadas HTTP expone el error en un signal de solo lectura.
- Los componentes reaccionan con `@if` y muestran un componente de alerta compartido.

## General

- SOLID (especialmente responsabilidad única), DRY, nombres autodescriptivos.
- Composición de componentes pequeños sobre herencia.
- Lógica desacoplada del template (testeable).
- Sin desuscripción manual necesaria con signals; si se usa un Observable directo, cancelar la suscripción al destruir el componente.