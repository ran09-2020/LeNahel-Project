/**
 * ⚠️ ROUTING RULES:
 * - Router is in main.tsx. Do NOT add another <BrowserRouter> here or anywhere.
 * - Use <Routes> + <Route> components ONLY. Do NOT use useRoutes().
 * - STATIC IMPORTS ONLY — no React.lazy() or dynamic import().
 * - Import from 'react-router' — NOT 'react-router-dom' (does not exist).
 */
import { Routes, Route } from 'react-router';
import Index from '@/pages/Index';
import EntryToRolePage from '@/pages/EntryToRolePage';
import PackageSelectionPage from '@/pages/PackageSelectionPage';
import { AuthPage } from '@/pages/AuthPage';
import { AuthCallbackPage } from '@/pages/AuthCallbackPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { PackageRoute } from '@/components/PackageRoute';
import { AdminRoute } from '@/components/AdminRoute';
import AdminPanel from '@/pages/AdminPanel';
import NoPackagePage from '@/pages/NoPackagePage';

export default function App() {
	return (
		<Routes>
			<Route path="/auth" element={<AuthPage />} />
			<Route path="/auth/callback" element={<AuthCallbackPage />} />
			<Route path="/auth/reset-password" element={<ResetPasswordPage />} />
			
			{/* Admin Panel */}
			<Route path="/admin" element={
				<AdminRoute>
					<AdminPanel />
				</AdminRoute>
			} />
			
			{/* No Package Error Page */}
			<Route path="/no-package" element={
				<ProtectedRoute>
					<NoPackagePage />
				</ProtectedRoute>
			} />

			{/* Main Menu / Package Selection */}
			<Route path="/" element={
				<PackageRoute>
					<PackageSelectionPage />
				</PackageRoute>
			} />

			{/* Views */}
			<Route path="/menu/knisa-latafkit" element={
				<PackageRoute>
					<EntryToRolePage />
				</PackageRoute>
			} />
			
			<Route path="/menu/nihul-shotef" element={
				<PackageRoute>
					<Index />
				</PackageRoute>
			} />

			<Route path="/menu/hybrid" element={
				<PackageRoute>
					<Index />
				</PackageRoute>
			} />

			<Route path="/menu/hybrid/knisa-latafkit" element={
				<PackageRoute>
					<EntryToRolePage />
				</PackageRoute>
			} />
		</Routes>
	);
}
