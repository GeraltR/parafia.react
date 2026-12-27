import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { fetchLiturgiaTopics, fetchParafiaTopics } from "./api/contentTopics";
import { trackPageView } from "./api/pageViews";
import { ConfigProvider } from "./context/ConfigProvider";
import { useConfigState } from "./context/configHooks";
import { SiteThemeProvider } from "./theme/SiteThemeProvider";
import { ScrollToTopButton } from "./components/ScrollToTopButton";
import { CookieNotice } from "./components/CookieNotice";
import { VersionUpdateModal } from "./components/VersionUpdateModal";
import { Home } from "./pages/Home";
import { LegalPage } from "./pages/LegalPage";
import { EVENTS_PATH, NEWS_PATH } from "./components/articles/ArticleItems";
import { sanitizeHtml } from "./utils/sanitizeHtml";

const ContentPage = lazy(() =>
  import("./pages/ContentPage").then((module) => ({ default: module.ContentPage })),
);
const EventsPage = lazy(() =>
  import("./pages/ArticlesPage").then((module) => ({ default: module.EventsPage })),
);
const NewsPage = lazy(() =>
  import("./pages/ArticlesPage").then((module) => ({ default: module.NewsPage })),
);

function AppShell() {
  const state = useConfigState();
  const location = useLocation();

  useEffect(() => {
    if (state.status !== "ready") {
      return;
    }
    trackPageView(location.pathname, document.referrer || null);
  }, [location.pathname, state.status]);

  if (state.status === "loading") {
    return <div className="flex min-h-screen items-center justify-center font-body text-ink-soft">Wczytywanie…</div>;
  }

  if (state.status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center font-body text-red-600">
        Nie udało się wczytać konfiguracji strony: {state.error.message}
      </div>
    );
  }

  return (
    <SiteThemeProvider theme={state.config.theme}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/parafia" element={<ContentPage title="Parafia" fetchTopics={fetchParafiaTopics} />} />
          <Route path="/liturgia" element={<ContentPage title="Liturgia" fetchTopics={fetchLiturgiaTopics} />} />
          <Route path={`${EVENTS_PATH}/:id?`} element={<EventsPage />} />
          <Route path={`${NEWS_PATH}/:id?`} element={<NewsPage />} />
          <Route
            path="/polityka-prywatnosci"
            element={
              <LegalPage title="Polityka prywatności">
                {state.config.theme.privacyPolicy && (
                  <div
                    className="rich-content font-body leading-relaxed text-ink-soft"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(state.config.theme.privacyPolicy) }}
                  />
                )}
              </LegalPage>
            }
          />
          <Route
            path="/deklaracja-dostepnosci"
            element={
              <LegalPage title="Deklaracja dostępności">
                {state.config.theme.accessibilityStatement && (
                  <div
                    className="rich-content font-body leading-relaxed text-ink-soft"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(state.config.theme.accessibilityStatement) }}
                  />
                )}
              </LegalPage>
            }
          />
        </Routes>
      </Suspense>
      <ScrollToTopButton />
      <CookieNotice />
      <VersionUpdateModal />
    </SiteThemeProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ConfigProvider>
        <AppShell />
      </ConfigProvider>
    </BrowserRouter>
  );
}

export default App;
