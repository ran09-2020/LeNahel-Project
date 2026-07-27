import { useNavigate } from 'react-router';

export default function PackageSelectionPage() {
	const navigate = useNavigate();

	return (
		<div className="min-h-screen bg-[#f8f9fa] flex flex-col items-center justify-center p-6" dir="rtl">
			{/* Header Section */}
			<div className="text-center mb-12">
				<h1 className="text-5xl font-bold text-[#1e3a5f] mb-4 firefox-compact-title">מנהל.פלוס</h1>
				<p className="text-xl text-gray-500 font-light firefox-compact-subtitle">המנטור האישי שלך לניהול בית הספר</p>
			</div>

			<h2 className="text-2xl font-semibold text-[#1e3a5f] mb-8 firefox-compact-h2">בחר את התצוגה שלך</h2>

			{/* Cards Section */}
			<div className="flex flex-col gap-5 w-full max-w-[600px]">
				
				{/* Card 1: כניסה לתפקיד */}
				<div 
					role="button"
					tabIndex={0}
					onClick={() => navigate('/menu/knisa-latafkit')}
					onKeyDown={(e) => e.key === 'Enter' && navigate('/menu/knisa-latafkit')}
					className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 text-right w-full border border-gray-100 hover:border-orange-200 block p-0 cursor-pointer"
				>
					<div className="flex items-center gap-4 md:gap-6 group p-4 md:p-6 w-full">
						<div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-orange-50 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-100 transition-colors">
							<i className="fa-solid fa-rocket text-xl md:text-2xl text-orange-500" />
						</div>
						<div className="flex-1 min-w-0 text-right">
							<h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">כניסה לתפקיד</h3>
							<p className="text-gray-400 text-base md:text-lg">תהליך ליווי מובנה למנהלים חדשים בשנה הראשונה</p>
						</div>
					</div>
				</div>

				{/* Card 2: ניהול שוטף */}
				<div 
					role="button"
					tabIndex={0}
					onClick={() => navigate('/menu/nihul-shotef')}
					onKeyDown={(e) => e.key === 'Enter' && navigate('/menu/nihul-shotef')}
					className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 text-right w-full border border-gray-100 hover:border-blue-200 block p-0 cursor-pointer"
				>
					<div className="flex items-center gap-4 md:gap-6 group p-4 md:p-6 w-full">
						<div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
							<i className="fa-solid fa-compass text-xl md:text-2xl text-blue-500" />
						</div>
						<div className="flex-1 min-w-0 text-right">
							<h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">ניהול שוטף</h3>
							<p className="text-gray-400 text-base md:text-lg">כלים וליווי לניהול יומיומי של בית הספר</p>
						</div>
					</div>
				</div>

				{/* Card 3: כניסה לתפקיד + ניהול שוטף */}
				<div 
					role="button"
					tabIndex={0}
					onClick={() => navigate('/menu/hybrid')}
					onKeyDown={(e) => e.key === 'Enter' && navigate('/menu/hybrid')}
					className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 text-right w-full border border-gray-100 hover:border-purple-200 block p-0 cursor-pointer"
				>
					<div className="flex items-center gap-4 md:gap-6 group p-4 md:p-6 w-full">
						<div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-100 transition-colors">
							<i className="fa-solid fa-layer-group text-xl md:text-2xl text-purple-500" />
						</div>
						<div className="flex-1 min-w-0 text-right">
							<h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">כניסה לתפקיד + ניהול שוטף</h3>
							<p className="text-gray-400 text-base md:text-lg">גישה מלאה לכל המודולים והכלים</p>
						</div>
					</div>
				</div>

			</div>
		</div>
	);
}
