import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Layout from "@/components/Layout"
import Garage from "@/pages/Garage"
import TeamDetail from "@/pages/TeamDetail"
import Radar from "@/pages/Radar"
import Profile from "@/pages/Profile"

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Garage />} />
          <Route path="/team/:id" element={<TeamDetail />} />
          <Route path="/radar" element={<Radar />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Routes>
    </Router>
  )
}
