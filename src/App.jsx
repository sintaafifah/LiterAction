import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import GlossaryPage from "./pages/GlossaryPage";
import FAQPage from "./pages/FAQPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ArtikelPage from "./pages/ArtikelPage";
import DetailArtikelPage from "./pages/DetailArtikelPage";

import ModulPage from "./pages/ModulPage";
import DetailModulPage from "./pages/DetailModulPage";
import DetailMateriPage from "./pages/DetailMateriPage";
import CaseStudyPage from "./pages/CaseStudyPage";
import QuizPage from "./pages/QuizPage";
import QuizResultPage from "./pages/QuizResultPage";
import AssessmentPage from "./pages/AssessmentPage";
import ProgressPage from "./pages/ProgressPage";

import TopicRoute from "./components/TopicRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <>
      <ScrollManager />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/artikel" element={<ArtikelPage />} />
        <Route path="/artikel/:slug" element={<DetailArtikelPage />} />
        <Route path="/glosarium" element={<GlossaryPage />} />
        <Route path="/faq" element={<FAQPage />} />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />

        <Route path="/dashboard" element={<Navigate to="/" replace />} />

        <Route path="/modul" element={<ModulPage />} />

        <Route
          path="/modul/:id"
          element={
            <TopicRoute>
              <DetailModulPage />
            </TopicRoute>
          }
        />

        <Route
          path="/modul/:id/materi/:materiId"
          element={
            <ProtectedRoute>
              <TopicRoute need="materi">
                <DetailMateriPage />
              </TopicRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/modul/:id/investigasi"
          element={
            <ProtectedRoute>
              <TopicRoute need="investigasi">
                <CaseStudyPage />
              </TopicRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/modul/:id/kuis"
          element={
            <ProtectedRoute>
              <TopicRoute need="kuis">
                <QuizPage />
              </TopicRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/modul/:id/hasil/:attemptId"
          element={
            <ProtectedRoute>
              <TopicRoute need="kuis">
                <QuizResultPage />
              </TopicRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <ProgressPage />
            </ProtectedRoute>
          }
        />

        <Route path="/assessment/:phase" element={<ProtectedRoute><AssessmentPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
