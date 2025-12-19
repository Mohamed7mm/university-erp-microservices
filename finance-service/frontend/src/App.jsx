import { useEffect, useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

function App() {
    const [students, setStudents] = useState([]);
    const [paymentForm, setPaymentForm] = useState({
        studentID: '',
        amount: '',
        method: 'cash',
        referenceNumber: ''
    });
    const [calcData, setCalcData] = useState(null);
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState('');

    const fetchReports = async () => {
        try {
            const res = await axios.get('/api/finance/reports');
            setReports(res.data);
        } catch {
            setMsg('خطأ في تحميل التقارير');
        }
    };

    const fetchStudents = async () => {
        // Note: students list تُقرأ من SA Backend عادة، لكن هنا هنركز على التقارير والمدفوعات
    };

    useEffect(() => {
        fetchReports();
        fetchStudents();
    }, []);

    const handlePayment = async (e) => {
        e.preventDefault();
        setMsg('');
        setLoading(true);
        try {
            await axios.post('/api/finance/transactions', {
                studentID: paymentForm.studentID,
                amount: Number(paymentForm.amount),
                method: paymentForm.method,
                referenceNumber: paymentForm.referenceNumber
            });
            setMsg('✅ تم تسجيل الدفعه');
            setPaymentForm({
                studentID: '',
                amount: '',
                method: 'cash',
                referenceNumber: ''
            });
            setCalcData(null);
            fetchReports();
        } catch {
            setMsg('❌ خطأ في تسجيل الدفعه');
        } finally {
            setLoading(false);
        }
    };

    const handleCalculate = async () => {
        setMsg('');
        if (!paymentForm.studentID) {
            setMsg('أدخل رقم الطالب أولاً');
            return;
        }
        try {
            const res = await axios.get(`/api/finance/calculate-by-credits/${paymentForm.studentID}`);
            setCalcData(res.data);
            // prefer expectedDue if positive, otherwise totalFees
            const suggested = res.data.expectedDue > 0 ? res.data.expectedDue : res.data.totalFees;
            setPaymentForm((p) => ({ ...p, amount: suggested }));
            setMsg('تم حساب المبلغ');
        } catch (err) {
            setMsg('خطأ في جلب بيانات المصاريف لهذا الطالب');
        }
    };

    const chartData =
        reports && reports.recentTransactions
            ? {
                labels: reports.recentTransactions
                    .slice()
                    .reverse()
                    .map((t) => new Date(t.date).toLocaleDateString()),
                datasets: [
                    {
                        label: 'Payments',
                        data: reports.recentTransactions
                            .slice()
                            .reverse()
                            .map((t) => t.amount),
                        borderColor: '#10B981',
                        backgroundColor: 'rgba(16,185,129,0.2)',
                        tension: 0.3
                    }
                ]
            }
            : null;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-emerald-500 text-white py-4 shadow">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold">Finance Dashboard - المالية</h1>
                    <span className="text-sm opacity-80">Port 3002 · AF Service</span>
                </div>
            </header>

            <main className="container mx-auto px-4 py-6 flex-1">
                {msg && (
                    <div className="mb-4 text-sm px-3 py-2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {msg}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    <section className="bg-white rounded-xl shadow p-4">
                        <h2 className="font-semibold mb-3 text-emerald-600">تسجيل دفعة</h2>
                        <form onSubmit={handlePayment} className="space-y-3 text-sm">
                            <div>
                                <label className="block mb-1">Student ID</label>
                                <div className="flex gap-2">
                                    <input
                                        className="flex-1 border rounded px-3 py-2"
                                        value={paymentForm.studentID}
                                        onChange={(e) =>
                                            setPaymentForm({ ...paymentForm, studentID: e.target.value })
                                        }
                                        required
                                    />
                                    <button type="button" onClick={handleCalculate} className="bg-slate-100 px-3 py-2 rounded text-sm">
                                        حساب المبلغ
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block mb-1">Amount</label>
                                <input
                                    type="number"
                                    className="w-full border rounded px-3 py-2"
                                    value={paymentForm.amount}
                                    onChange={(e) =>
                                        setPaymentForm({ ...paymentForm, amount: e.target.value })
                                    }
                                    required
                                />
                                {calcData && (
                                    <div className="mt-2 text-xs bg-slate-50 p-2 rounded border">
                                        <div>ساعات مسجلة: {calcData.creditHours}</div>
                                        <div>سعر الساعة: {calcData.pricePerHour} ج</div>
                                        <div>إجمالي الرسوم: {calcData.totalFees} ج</div>
                                        <div>متوقع الدفع الآن: {calcData.expectedDue} ج</div>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block mb-1">Method</label>
                                <select
                                    className="w-full border rounded px-3 py-2"
                                    value={paymentForm.method}
                                    onChange={(e) =>
                                        setPaymentForm({ ...paymentForm, method: e.target.value })
                                    }
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="bank">Bank</option>
                                </select>
                            </div>
                            <div>
                                <label className="block mb-1">Reference</label>
                                <input
                                    className="w-full border rounded px-3 py-2"
                                    value={paymentForm.referenceNumber}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            referenceNumber: e.target.value
                                        })
                                    }
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-emerald-500 text-white px-4 py-2 rounded hover:bg-emerald-600 disabled:opacity-50"
                            >
                                {loading ? 'جاري الحفظ...' : 'حفظ الدفعه'}
                            </button>
                        </form>
                    </section>

                    <section className="bg-white rounded-xl shadow p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="font-semibold text-emerald-600">التقارير المالية</h2>
                            <button
                                onClick={fetchReports}
                                className="text-xs bg-slate-100 px-3 py-1 rounded hover:bg-slate-200"
                            >
                                تحديث
                            </button>
                        </div>
                        {reports ? (
                            <>
                                <p className="text-sm mb-3">
                                    إجمالي الإيرادات:{" "}
                                    <span className="font-semibold text-emerald-600">
                                        {reports.totalRevenue} EGP
                                    </span>
                                </p>
                                {chartData && (
                                    <div className="h-56">
                                        <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-sm text-slate-500">لا توجد بيانات تقارير بعد.</p>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default App;
