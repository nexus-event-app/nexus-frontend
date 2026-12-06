import { lazy } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Navigate } from '@/shared/i18n/router'
import { GAME_SLUG } from '@/shared/config/gameName'
import { paths } from '@/shared/config/paths'
import RequireAdmin from '@/features/auth/components/RequireAdmin'
import RequireAuth from '@/features/auth/components/RequireAuth'
import AdminLayout from '@/features/admin/components/AdminLayout'
import NotFound from '@/shared/components/NotFound'
import RootLayout from './layout/RootLayout'
import LegacyPathRedirect from './layout/LegacyPathRedirect'
import { DEFAULT_LANGUAGE, routeSegment, routeSubsegment } from '@/shared/i18n/languages'
import { ROUTE_SEGMENTS } from '@/shared/i18n/routeSegments'

const HomePage = lazy(() => import('@/features/home/pages/HomePage'))
const NewsListPage = lazy(() => import('@/features/news/pages/NewsListPage'))
const NewsDetailPage = lazy(() => import('@/features/news/pages/NewsDetailPage'))
const JobsListPage = lazy(() => import('@/features/jobs/pages/JobsListPage'))
const JobDetailPage = lazy(() => import('@/features/jobs/pages/JobDetailPage'))
const SavedJobsPage = lazy(() => import('@/features/jobs/pages/SavedJobsPage'))
const ForumPage = lazy(() => import('@/features/forum/pages/ForumPage'))
const DiscussionDetailPage = lazy(() => import('@/features/forum/pages/DiscussionDetailPage'))
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'))
const EditProfilePage = lazy(() => import('@/features/profile/pages/EditProfilePage'))
const OwnProfileRedirect = lazy(() => import('@/features/profile/pages/OwnProfileRedirect'))
const NotificationsPage = lazy(() => import('@/features/notifications/pages/NotificationsPage'))
const LearningPathsPage = lazy(() => import('@/features/learning/pages/LearningPathsPage'))
const LearningPathPage = lazy(() => import('@/features/learning/pages/LearningPathPage'))
const GlossaryPage = lazy(() => import('@/features/learning/pages/GlossaryPage'))
const LetterGamePage = lazy(() => import('@/features/game/pages/LetterGamePage'))
const GuidesListPage = lazy(() => import('@/features/guides/pages/GuidesListPage'))
const GuideDetailPage = lazy(() => import('@/features/guides/pages/GuideDetailPage'))
const EventsPage = lazy(() => import('@/features/events/pages/EventsPage'))
const NewEventPage = lazy(() => import('@/features/events/pages/NewEventPage'))
const AboutPage = lazy(() => import('@/features/about/pages/AboutPage'))
const ContactPage = lazy(() => import('@/features/contact/pages/ContactPage'))
const SearchPage = lazy(() => import('@/features/search/pages/SearchPage'))
const TestimonialsPage = lazy(() => import('@/features/testimonials/pages/TestimonialsPage'))
const LegalNoticePage = lazy(() => import('@/features/legal/pages/LegalNoticePage'))
const PrivacyPage = lazy(() => import('@/features/legal/pages/PrivacyPage'))
const CookiesPage = lazy(() => import('@/features/legal/pages/CookiesPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('@/features/auth/pages/VerifyEmailPage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'))
const GoogleReturnPage = lazy(() => import('@/features/auth/pages/GoogleReturnPage'))
const AdminDashboardPage = lazy(() => import('@/features/admin/pages/AdminDashboardPage'))
const AdminNewsPage = lazy(() => import('@/features/admin/pages/AdminNewsPage'))
const AdminJobsPage = lazy(() => import('@/features/admin/pages/AdminJobsPage'))
const AdminForumPage = lazy(() => import('@/features/admin/pages/AdminForumPage'))
const AdminTestimonialsPage = lazy(() => import('@/features/admin/pages/AdminTestimonialsPage'))
const AdminUsersPage = lazy(() => import('@/features/admin/pages/AdminUsersPage'))
const AdminUserProfilePage = lazy(() => import('@/features/admin/pages/AdminUserProfilePage'))
const AdminImportPage = lazy(() => import('@/features/admin/pages/AdminImportPage'))
const AdminReportsPage = lazy(() => import('@/features/admin/pages/AdminReportsPage'))
const AdminEventsPage = lazy(() => import('@/features/admin/pages/AdminEventsPage'))
const AdminGuidesPage = lazy(() => import('@/features/admin/pages/AdminGuidesPage'))

function ForumNewRedirect() {
  const { search } = useLocation()
  return <Navigate to={`${paths.forum}${search}`} replace />
}

const PUBLIC_LANGUAGES = [
  { prefix: '/', lang: DEFAULT_LANGUAGE },
  { prefix: '/ca', lang: 'ca' },
  { prefix: '/en', lang: 'en' },
]

function publicRoutes({ prefix, lang }) {
  const seg = (esSegment) => routeSegment(esSegment, lang)
  const withAuth = (page) => <RequireAuth>{page}</RequireAuth>
  const forum = seg('foro')
  const legacy =
    lang === DEFAULT_LANGUAGE ? [] : Object.keys(ROUTE_SEGMENTS).filter((esSegment) => seg(esSegment) !== esSegment)

  return (
    <Route key={prefix} path={prefix} element={<RootLayout />}>
      <Route index element={<HomePage />} />
      <Route path={seg('noticias')} element={<NewsListPage />} />
      <Route
        path={`${seg('noticias')}/:idSlug`}
        element={
          <RequireAuth signUpReason="news.detail.signUpToRead">
            <NewsDetailPage />
          </RequireAuth>
        }
      />
      <Route path={seg('empleo')} element={<JobsListPage />} />
      <Route
        path={`${seg('empleo')}/${routeSubsegment('empleo', 'guardadas', lang)}`}
        element={withAuth(<SavedJobsPage />)}
      />
      <Route
        path={`${seg('empleo')}/:idSlug`}
        element={
          <RequireAuth signUpReason="jobs.detail.signUpToView">
            <JobDetailPage />
          </RequireAuth>
        }
      />
      <Route path={forum} element={<ForumPage />} />
      <Route path={`${forum}/${routeSubsegment('foro', 'nueva', lang)}`} element={<ForumNewRedirect />} />
      <Route path={`${forum}/:idSlug`} element={<DiscussionDetailPage />} />
      <Route path={seg('testimonios')} element={<TestimonialsPage />} />
      <Route path={seg('buscar')} element={<SearchPage />} />
      <Route path={seg('sobre-el-proyecto')} element={<AboutPage />} />
      <Route path={seg('contacto')} element={<ContactPage />} />
      <Route path={seg('rutas')} element={<LearningPathsPage />} />
      <Route path={`${seg('rutas')}/:pathSlug`} element={<LearningPathPage />} />
      <Route path={seg('glosario')} element={<GlossaryPage />} />
      <Route path={seg(GAME_SLUG.es)} element={<LetterGamePage />} />
      <Route path={seg('guias')} element={<GuidesListPage />} />
      <Route path={`${seg('guias')}/:slug`} element={<GuideDetailPage />} />
      <Route path={seg('eventos')} element={<EventsPage />} />
      <Route
        path={`${seg('eventos')}/${routeSubsegment('eventos', 'nuevo', lang)}`}
        element={withAuth(<NewEventPage />)}
      />
      <Route path={seg('notificaciones')} element={withAuth(<NotificationsPage />)} />
      <Route
        path={`${seg('perfil')}/${routeSubsegment('perfil', 'editar', lang)}`}
        element={withAuth(<EditProfilePage />)}
      />
      <Route path={seg('perfil')} element={withAuth(<OwnProfileRedirect />)} />
      <Route
        path={`${seg('perfil')}/:idSlug`}
        element={
          <RequireAuth signUpReason="profile.view.signUpToView">
            <ProfilePage />
          </RequireAuth>
        }
      />
      <Route path={seg('aviso-legal')} element={<LegalNoticePage />} />
      <Route path={seg('privacidad')} element={<PrivacyPage />} />
      <Route path={seg('cookies')} element={<CookiesPage />} />
      <Route path={seg('login')} element={<LoginPage />} />
      <Route path={seg('registro')} element={<RegisterPage />} />
      <Route path={`${seg('registro')}/google`} element={<GoogleReturnPage />} />
      <Route path={seg('recuperar-contrasena')} element={<ForgotPasswordPage />} />
      <Route path={seg('restablecer-contrasena')} element={<ResetPasswordPage />} />
      <Route path={seg('verificar-email')} element={<VerifyEmailPage />} />
      {legacy.map((esSegment) => (
        <Route key={esSegment} path={`${esSegment}/*`} element={<LegacyPathRedirect />} />
      ))}
      {lang !== DEFAULT_LANGUAGE && (
        <>
          <Route path={`${forum}/nueva`} element={<LegacyPathRedirect />} />
          <Route path={`${seg('empleo')}/guardadas`} element={<LegacyPathRedirect />} />
          <Route path={`${seg('perfil')}/editar`} element={<LegacyPathRedirect />} />
          <Route path={`${seg('eventos')}/nuevo`} element={<LegacyPathRedirect />} />
        </>
      )}
      <Route path="*" element={<NotFound />} />
    </Route>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      {PUBLIC_LANGUAGES.map(publicRoutes)}

      <Route
        path="admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="noticias" element={<AdminNewsPage />} />
        <Route path="empleo" element={<AdminJobsPage />} />
        <Route path="foro" element={<AdminForumPage />} />
        <Route path="testimonios" element={<AdminTestimonialsPage />} />
        <Route path="usuarios" element={<AdminUsersPage />} />
        <Route path="usuarios/:userId/perfil" element={<AdminUserProfilePage />} />
        <Route path="importacion" element={<AdminImportPage />} />
        <Route path="reportes" element={<AdminReportsPage />} />
        <Route path="eventos" element={<AdminEventsPage />} />
        <Route path="guias" element={<AdminGuidesPage />} />
        <Route path="*" element={<NotFound embedded />} />
      </Route>
    </Routes>
  )
}
