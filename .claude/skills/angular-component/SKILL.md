---
name: angular-component
description: Crea componentes Angular 22 standalone para Casa de Dios siguiendo el patrón exacto del proyecto (signals, httpResource, tres capas de servicio, Tailwind con @theme). Úsala al crear o modificar cualquier componente, servicio o tipo en los módulos del frontend.
---

# Crear componente Angular — Casa de Dios

Antes de escribir código, lee `CLAUDE.md` en la raíz del repo: ahí están las reglas obligatorias del proyecto. Esta skill es el procedimiento paso a paso para aplicarlas.

## 1. Revisar antes de crear

- ¿Existe ya un componente compartido que resuelve esto? Revisar `shared/components/`: `select`, `confirm-dialog`, `date-picker`, `phone-input`, `toast-container`, `main-layout`.
- ¿Existe ya un pipe para esta transformación? Revisar `pipes/` del módulo.
- Si el componente necesita datos de la API, ¿ya existe el servicio de negocio del módulo, o hay que crearlo?

## 2. Estructura de archivos

Para un componente en `modules/<modulo>/components/<nombre>/`, crear siempre 4 archivos:

```
<nombre>.ts
<nombre>.html
<nombre>.css
<nombre>.spec.ts
```

## 3. Plantilla del componente (`.ts`)

```typescript
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';

@Component({
  selector: 'app-<nombre>',
  imports: [],
  templateUrl: './<nombre>.html',
  styleUrl: './<nombre>.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class <Nombre> {
  // inputs/outputs con signals, nunca @Input()/@Output()
  // id = input.required<number>();
  // saved = output<void>();

  // estado local con signals
}
```

## 4. Si lista datos de una API

No llamar `HttpClient` desde el componente. Seguir el patrón de tres capas:

1. **`<modulo>-api.service.ts`**: un método por operación HTTP, sin lógica.
2. **`<modulo>.service.ts`**: `httpResource` para GET, signals privados de filtros/selección, `computed` públicos de solo lectura. Ejemplo de referencia exacto a imitar: `modules/disciples/services/disciples.service.ts`.
3. El componente solo consume el servicio de negocio y expone un `viewState` computed tipo `'error' | 'initialLoading' | 'empty' | 'ready'` consumido con `@switch` en el template.

## 5. Tipos

Antes de crear el componente, asegurar que existan (o crearlos) en `modules/<modulo>/types/`:
- `<modulo>-request.types.ts`
- `<modulo>-response.types.ts`
- `enums/<modulo>.enums.ts`

## 6. Template (`.html`)

- Solo `@if`/`@for`/`@switch`, siempre con `track` en `@for`.
- Usar las clases de color de `@theme` (`text-primary`, `bg-surface-container-low`, `text-on-surface-variant`, etc.), nunca hex ni arbitrarios.
- Orden de clases: layout → dimensiones → espaciado → color/bordes → radius/sombras → estados.
- Indentación clara, un atributo largo por línea si el elemento tiene muchos bindings.

## 7. Verificación final

- ¿Hay algún `any`? Eliminarlo.
- ¿Hay algún color fuera de la paleta del `@theme`? Corregirlo.
- ¿El componente tiene `ChangeDetectionStrategy.OnPush`?
- ¿Los filtros/formularios usan `ngModel` + signal, no Reactive Forms?
- ¿Las URLs están en `ApiEndpoints`, no hardcodeadas?
- ¿Se ve visualmente consistente con un módulo ya existente (disciples o cell-groups)? Comparar en el navegador antes de dar por terminado.
- Correr grep de colores hex/arbitrarios sobre los archivos nuevos y confirmar que no aparece nada.