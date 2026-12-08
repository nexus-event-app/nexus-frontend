import Alert from '@/shared/components/Alert'
import Button from '@/shared/components/Button'
import CheckboxField from '@/shared/components/CheckboxField'
import FormField from '@/shared/components/FormField'
import { useForm } from '@/shared/hooks/useForm'
import { GUIDE_CATEGORIES } from '@/features/guides/config/categories'
import { absoluteUrl } from '@/shared/config/site'
import { paths } from '@/shared/config/paths'
import { authorIdFrom } from '../utils/guideAuthor'
import { validateGuide } from '../utils/validators'

const TRANSLATIONS = [
  { suffix: 'Ca', legend: 'Català', language: 'catalán' },
  { suffix: 'En', legend: 'English', language: 'inglés' },
]

function toValues(guide) {
  return {
    title: guide?.title ?? '',
    slug: guide?.slug ?? '',
    description: guide?.description ?? '',
    content: guide?.content ?? '',
    category: guide?.category ?? 'PRIMEROS_PASOS',
    keywords: guide?.keywords ?? '',
    keywordsCa: guide?.keywordsCa ?? '',
    keywordsEn: guide?.keywordsEn ?? '',
    titleCa: guide?.titleCa ?? '',
    descriptionCa: guide?.descriptionCa ?? '',
    contentCa: guide?.contentCa ?? '',
    titleEn: guide?.titleEn ?? '',
    descriptionEn: guide?.descriptionEn ?? '',
    contentEn: guide?.contentEn ?? '',
    published: guide?.published ?? false,
    authorProfile: guide?.author ? absoluteUrl(paths.profile(guide.author)) : '',
  }
}

export default function GuideForm({ guide, onSubmit, onCancel }) {
  const editing = Boolean(guide)

  const form = useForm({
    initialValues: toValues(guide),
    validate: validateGuide,
    onSubmit: (values) =>
      onSubmit({
        title: values.title.trim(),
        slug: values.slug.trim() || null,
        description: values.description.trim(),
        content: values.content.trim(),
        category: values.category,
        keywords: values.keywords.trim() || null,
        keywordsCa: values.keywordsCa.trim() || null,
        keywordsEn: values.keywordsEn.trim() || null,
        titleCa: values.titleCa.trim() || null,
        descriptionCa: values.descriptionCa.trim() || null,
        contentCa: values.contentCa.trim() || null,
        titleEn: values.titleEn.trim() || null,
        descriptionEn: values.descriptionEn.trim() || null,
        contentEn: values.contentEn.trim() || null,
        published: values.published,
        authorId: authorIdFrom(values.authorProfile),
      }),
  })

  return (
    <form onSubmit={form.handleSubmit} noValidate className="form-grid">
      <FormField {...form.getFieldProps('title')} label="Título" maxLength={200} required />
      <FormField
        {...form.getFieldProps('slug')}
        label="Dirección"
        hint="Lo que va después de /guias/. Si lo dejas vacío, se crea a partir del título. Cambiarla rompe los enlaces antiguos."
        maxLength={120}
        placeholder="que-hacer-despues-de-un-bootcamp"
      />
      <FormField {...form.getFieldProps('category')} as="select" label="Tema" required>
        {GUIDE_CATEGORIES.map((category) => (
          <option key={category.value} value={category.value}>
            {category.adminLabel}
          </option>
        ))}
      </FormField>
      <FormField
        {...form.getFieldProps('description')}
        as="textarea"
        rows={2}
        label="Descripción"
        hint={`La que sale en Google debajo del título. Mejor por debajo de 160 caracteres (ahora: ${form.values.description.trim().length}).`}
        maxLength={300}
        required
      />
      <FormField
        {...form.getFieldProps('content')}
        as="textarea"
        rows={18}
        label="Contenido"
        hint="Separa los párrafos con una línea en blanco. «## Título» para un apartado, «### Título» para un subapartado, «- » para listas, «1. » para listas numeradas, **negrita**, `código` entre comillas invertidas, [texto](/eventos) para enlaces y, para lo que se escribe o sale en el terminal, un bloque entre dos líneas con ``` (por ejemplo ```bash)."
        maxLength={50000}
        required
      />
      {TRANSLATIONS.map((translation) => (
        <fieldset key={translation.suffix} className="form-grid col-span-full rounded-2xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-ink">{translation.legend}</legend>
          <p className="col-span-full -mt-1 text-sm text-ink-muted">
            Opcional. Si dejas algún campo vacío, en {translation.language} se mostrará la versión en castellano.
          </p>
          <FormField
            {...form.getFieldProps(`title${translation.suffix}`)}
            label={`Título (${translation.legend})`}
            maxLength={200}
          />
          <FormField
            {...form.getFieldProps(`description${translation.suffix}`)}
            as="textarea"
            rows={2}
            label={`Descripción (${translation.legend})`}
            maxLength={300}
          />
          <FormField
            {...form.getFieldProps(`content${translation.suffix}`)}
            as="textarea"
            rows={10}
            label={`Contenido (${translation.legend})`}
            maxLength={50000}
          />
          <FormField
            {...form.getFieldProps(`keywords${translation.suffix}`)}
            label={`Palabras clave (${translation.legend})`}
            maxLength={300}
          />
        </fieldset>
      ))}
      <FormField
        {...form.getFieldProps('keywords')}
        label="Palabras clave"
        hint="Separadas por comas, hasta 10. Salen como etiquetas al lado del título de la píldora; la primera, más grande. Si lo dejas vacío, sale la ilustración."
        maxLength={300}
        placeholder="Síndrome del impostor, Autoestima, Logros"
      />
      <FormField
        {...form.getFieldProps('authorProfile')}
        label="Creada por"
        hint={
          guide?.author
            ? `Ahora sale «Creada por ${guide.author.name}» al final de la píldora. Déjalo vacío si la ha escrito Primer Commit.`
            : 'Si la ha escrito una persona de la comunidad, pega el enlace de su perfil: al final saldrá «Creada por» con su nombre y un enlace a su perfil. Déjalo vacío si la ha escrito Primer Commit.'
        }
        inputMode="url"
        placeholder="https://primercommit.es/perfil/12-marta"
      />
      <CheckboxField
        name="published"
        label="Publicada"
        hint="Mientras no la publiques, solo la verás aquí."
        checked={form.values.published}
        onChange={form.handleChange}
      />
      <footer className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={form.submitting}>
          Cancelar
        </Button>
        <Button type="submit" loading={form.submitting}>
          {editing ? 'Guardar cambios' : 'Crear píldora'}
        </Button>
      </footer>
      {form.formError && <Alert variant="error">{form.formError}</Alert>}
    </form>
  )
}
