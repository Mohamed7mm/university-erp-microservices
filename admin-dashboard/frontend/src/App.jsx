import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
    const [dashboard, setDashboard] = useState(null);
    const [holdStudents, setHoldStudents] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const [dashRes, holdRes] = await Promise.all([
                axios.get('/api/admin/dashboard'),
                axios.get('/api/admin/students/hold')
            ]);
            setDashboard(dashRes.data);
            setHoldStudents(holdRes.data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-violet-500 text-white py-4 shadow">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold">Admin Dashboard - لوحة الإدارة</h1>
                    <span className="text-sm opacity-80">Port 3003 · Admin Service</span>
                </div>
            </header>

            <main className="container mx-auto px-4 py-6 flex-1">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold text-violet-600">نظرة عامة على النظام</h2>
                    <button
                        onClick={fetchDashboard}
                        className="text-xs bg-slate-100 px-3 py-1 rounded hover:bg-slate-200"
                    >
                        تحديث
                    </button>
                </div>

                {loading && <p className="text-sm text-slate-500 mb-4">جارِ تحميل البيانات...</p>}

                {dashboard && (
                    <div className="grid md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-white rounded-xl shadow p-4">
                            <p className="text-sm text-slate-500">إجمالي الطلاب</p>
                            <p className="text-2xl font-bold mt-1">{dashboard.totalStudents}</p>
                        </div>
                        <div className="bg-white rounded-xl shadow p-4">
                            <p className="text-sm text-slate-500">طلاب عليهم حظر مالي</p>
                            <p className="text-2xl font-bold mt-1 text-red-500">
                                {dashboard.studentsOnHold}
                            </p>
                        </div>
                        <div className="bg-white rounded-xl shadow p-4">
                            <p className="text-sm text-slate-500">إجمالي الإيرادات</p>
                            <p className="text-2xl font-bold mt-1 text-emerald-600">
                                {dashboard.totalRevenue} EGP
                            </p>
                        </div>
                    </div>
                )}

                <section className="bg-white rounded-xl shadow p-4">
                    <h3 className="font-semibold mb-3 text-violet-600">
                        الطلاب تحت الحظر المالي
                    </h3>
                    {holdStudents.length === 0 ? (
                        <p className="text-sm text-slate-500">
                            لا يوجد طلاب تحت الحظر المالي الآن.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border">
                                <thead className="bg-slate-100">
                                    <tr>
                                        <th className="p-2 border">ID</th>
                                        <th className="p-2 border">الاسم</th>
                                        <th className="p-2 border">الحالة المالية</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {holdStudents.map((s) => (
                                        <tr key={s.studentID} className="hover:bg-slate-50">
                                            <td className="p-2 border">{s.studentID}</td>
                                            <td className="p-2 border">{s.profile?.name}</td>
                                            <td className="p-2 border text-xs">
                                                {s.financialStatus?.paymentStatus} ·
                                                {' '}
                                                {s.financialStatus?.due} EGP due
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default App;
