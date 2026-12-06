import { Link } from '@/shared/i18n/router'
import { legalConfig } from '@/shared/config/legal'
import { paths } from '@/shared/config/paths'
import { siteConfig } from '@/shared/config/site'
import ContactEmail from '../components/ContactEmail'
import LegalPage from '../components/LegalPage'
import LegalValue from '../components/LegalValue'
import OwnerDetails from '../components/OwnerDetails'
import { GAME_NAME } from '@/shared/config/gameName'

const SECTIONS = [
  {
    id: 'responsable',
    title: '1. Responsable del tratamiento',
    content: (
      <>
        <p>El responsable de tus datos personales es el titular de {siteConfig.name}:</p>
        <OwnerDetails />
      </>
    ),
  },
  {
    id: 'datos',
    title: '2. Qué datos tratamos',
    content: (
      <ul>
        <li>
          <strong>Datos de tu cuenta:</strong> nombre, email y contraseña. La contraseña se guarda cifrada y nadie,
          tampoco nosotros, puede verla.
        </li>
        <li>
          <strong>Si entras con Google:</strong> Google nos facilita tu nombre, tu email (y si está verificado) y un
          identificador de tu cuenta de Google, para reconocerte las próximas veces. No recibimos tu contraseña de
          Google ni guardamos tu foto ni ningún otro dato de tu cuenta. La cuenta solo se crea cuando aceptas estas
          condiciones; si ya tenías una con el mismo email, se vincula a ella. Google trata tus datos según su propia
          política de privacidad.
        </li>
        <li>
          <strong>Lo que publicas:</strong> debates, comentarios, «me gusta» y testimonios (con el nombre, el cargo y la
          ubicación que indiques).
        </li>
        <li>
          <strong>Tu perfil, si decides completarlo:</strong> foto, titular, presentación, tecnologías y enlaces a
          GitHub o LinkedIn. Todo es opcional y puedes cambiarlo o borrarlo cuando quieras desde «Editar perfil». Al
          subir una foto eliminamos sus metadatos (como la ubicación donde se hizo).
        </li>
        <li>
          <strong>Eventos y actividad en la web:</strong> los eventos que compartes (título, descripción, fecha, lugar y
          enlace), los eventos en los que marcas «Voy», las ofertas que guardas, tu progreso en las rutas de aprendizaje
          y tus notificaciones.
        </li>
        <li>
          <strong>Denuncias:</strong> si denuncias un contenido, guardamos el motivo y los detalles que indiques para
          poder moderarlo.
        </li>
        <li>
          <strong>Formulario de contacto:</strong> tu nombre, tu email, el motivo y tu mensaje. No se guardan en la web:
          nos llegan por email para que podamos responderte.
        </li>
        <li>
          <strong>Datos técnicos:</strong> la dirección IP se usa de forma temporal, solo en memoria, para limitar
          abusos como intentos masivos de inicio de sesión. No la guardamos.
        </li>
        <li>
          <strong>Estadísticas de visitas:</strong> contamos las páginas que se visitan con GoatCounter, sin cookies y
          sin datos que te identifiquen (solo la página, la web de la que llegas, el país aproximado y el tipo de
          dispositivo). También contamos, sin identificarte, cuántas partidas de {GAME_NAME.es} se empiezan y cuántos
          niveles se superan. Nos sirve para saber qué partes del sitio son útiles. Base legal: nuestro interés legítimo
          en mejorar el sitio (art. 6.1.f RGPD).
        </li>
      </ul>
    ),
  },
  {
    id: 'finalidad',
    title: '3. Para qué los usamos y con qué base legal',
    content: (
      <ul>
        <li>
          <strong>Gestionar tu cuenta y permitirte participar</strong> en el foro y en los testimonios. Base legal: la
          ejecución de las condiciones de uso que aceptas al registrarte (art. 6.1.b RGPD).
        </li>
        <li>
          <strong>Enviarte los emails necesarios del servicio</strong>, como verificar tu email o recuperar tu
          contraseña. Base legal: la ejecución de las condiciones de uso (art. 6.1.b RGPD).
        </li>
        <li>
          <strong>Moderar la comunidad y proteger el servicio</strong> frente a abusos. Base legal: nuestro interés
          legítimo en mantener un espacio seguro (art. 6.1.f RGPD).
        </li>
        <li>
          <strong>Publicar tu testimonio</strong> si nos lo envías y lo aprobamos. Base legal: tu consentimiento al
          enviarlo (art. 6.1.a RGPD), que puedes retirar cuando quieras.
        </li>
        <li>
          <strong>Responder a tus consultas</strong> cuando nos escribes por el formulario o por email. Base legal: tu
          consentimiento al enviarnos el mensaje (art. 6.1.a RGPD).
        </li>
      </ul>
    ),
  },
  {
    id: 'publico',
    title: '4. Qué es público',
    content: (
      <p>
        Tu nombre aparece junto a los debates y comentarios que publicas, y los testimonios aprobados muestran el
        nombre, el cargo y la ubicación que indicaste. Tu perfil es público dentro de la web, pero solo muestra tu
        nombre, la fecha en que te uniste y los datos de perfil que hayas añadido. Tu actividad (tus debates, tus
        testimonios y tus contadores) solo la ves tú en tu perfil. Los eventos que compartes se publican sin tu nombre.
        Los perfiles no se indexan en buscadores. Tu email nunca se muestra a otras personas.
      </p>
    ),
  },
  {
    id: 'conservacion',
    title: '5. Cuánto tiempo los conservamos',
    content: (
      <p>
        Mientras tu cuenta esté activa. Puedes eliminarla tú cuando quieras desde «Editar perfil» → «Eliminar tu
        cuenta»: se borran al momento tu nombre, tu email, tu contraseña, tu perfil, tu foto, tus testimonios, tus
        ofertas guardadas, tu progreso y tus notificaciones. Los eventos que compartiste siguen publicados, sin ningún
        dato tuyo, y tus «Voy» quedan solo como un recuento anónimo. Tus discusiones y respuestas del foro se conservan
        anonimizadas, firmadas como «Cuenta eliminada», para no romper las conversaciones de otras personas; si
        prefieres que también se borren, puedes eliminarlas antes o pedírnoslo. Las copias de seguridad, que solo se
        usan para recuperar el sitio ante un fallo, se sobrescriben en un máximo de 14 días. Los mensajes del formulario
        de contacto se conservan en nuestro correo solo el tiempo necesario para atender tu consulta.
      </p>
    ),
  },
  {
    id: 'destinatarios',
    title: '6. Con quién los compartimos',
    content: (
      <p>
        No vendemos ni cedemos tus datos a terceros. Para alojar el sitio usamos un proveedor que actúa como encargado
        del tratamiento y solo trata los datos siguiendo nuestras instrucciones:{' '}
        <LegalValue value={legalConfig.hostingProvider} />. Para enviar los emails de la web y los mensajes del
        formulario de contacto usamos Brevo (Francia). Nuestro correo (<ContactEmail />) está alojado en DonDominio
        (España) y recibimos una copia de los mensajes en Gmail. Para las estadísticas de visitas usamos GoatCounter,
        que solo recibe datos de visita sin identificarte. Si eliges entrar con Google, Google interviene en el inicio
        de sesión. Google, también como proveedor de Gmail, puede tratar datos en Estados Unidos con las garantías que
        exige el RGPD, como el Marco de Privacidad de Datos UE-EE. UU. Si cualquier otro proveedor tratara datos fuera
        del Espacio Económico Europeo, lo haría con esas mismas garantías.
      </p>
    ),
  },
  {
    id: 'derechos',
    title: '7. Tus derechos',
    content: (
      <>
        <p>
          Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación
          del tratamiento y portabilidad, y retirar tu consentimiento, escribiendo a <ContactEmail /> desde el email de
          tu cuenta. Para la supresión no hace falta escribirnos: puedes eliminar tu cuenta tú desde «Editar perfil».
        </p>
        <p>
          Si crees que no hemos tratado bien tus datos, puedes presentar una reclamación ante la Agencia Española de
          Protección de Datos en{' '}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer" className="link">
            www.aepd.es
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'seguridad',
    title: '8. Seguridad',
    content: (
      <p>
        Aplicamos medidas técnicas para proteger tus datos: contraseñas cifradas, conexiones seguras (HTTPS), acceso
        restringido al panel de administración y límites contra el abuso.
      </p>
    ),
  },
  {
    id: 'menores',
    title: '9. Menores de edad',
    content: <p>Para crear una cuenta debes tener al menos 14 años.</p>,
  },
  {
    id: 'cambios',
    title: '10. Cambios en esta política',
    content: (
      <p>
        Si cambiamos esta política, actualizaremos la fecha de arriba y, si el cambio es importante, te avisaremos. Para
        saber qué guardamos en tu navegador, consulta la{' '}
        <Link to={paths.cookies} className="link">
          política de cookies
        </Link>
        .
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      description={`Qué datos personales trata ${siteConfig.name}, para qué y cómo ejercer tus derechos.`}
      path={paths.privacy}
      sections={SECTIONS}
    />
  )
}
