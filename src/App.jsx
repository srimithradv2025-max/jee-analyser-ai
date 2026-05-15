import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import Home from "./pages/Home";
import SubjectPage from "./pages/SubjectPage";
import PapersPage from "./pages/PapersPage";
import FrequentPage from "./pages/FrequentPage";
import TestPage from "./pages/TestPage";
import Analytics from "./pages/Analytics";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<AppLayout />}>

          {/* Home */}
          <Route index element={<Home />} />

          {/* Top Navbar Routes */}
          <Route
            path="mathematics"
            element={<SubjectPage />}
          />

          <Route
            path="physics"
            element={<SubjectPage />}
          />

          <Route
            path="chemistry"
            element={<SubjectPage />}
          />

          {/* Dynamic Subject Routes */}
          <Route path="subject/:name" element={<SubjectPage />}>
            <Route path="papers" element={<PapersPage />} />
            <Route path="frequent" element={<FrequentPage />} />
            <Route path="test" element={<TestPage />} />
          </Route>

          {/* Analytics */}
          <Route path="analytics" element={<Analytics />} />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}