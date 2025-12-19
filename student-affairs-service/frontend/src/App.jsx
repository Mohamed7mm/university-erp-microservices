import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({
        studentID: '',
        name: '',
        email: '',
        phone: '',
        totalCredits: 0
    });

    const fetchStudents = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/students');
            setStudents(res.data || []);
        } catch (err) {
            setError('خطأ في تحميل الطلاب');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        
        try {
            if (editingId) {
                // تحديث الطالب
                await axios.put(`/api/students/${editingId}`, {
                    profile: {
                        name: form.name,
                        email: form.email,
                        phone: form.phone
                    },
                    academicRecord: { totalCredits: parseInt(form.totalCredits || 0, 10) }
                });
                setSuccessMessage('تم تحديث بيانات الطالب بنجاح');
                setEditingId(null);
            } else {
                // إضافة طالب جديد
                await axios.post('/api/students', {
                    studentID: form.studentID,
                    profile: {
                        name: form.name,
                        email: form.email,
                        phone: form.phone
                    },
                    academicRecord: { totalCredits: parseInt(form.totalCredits || 0, 10) }
                });
                setSuccessMessage('تم إضافة الطالب بنجاح');
            }
            setForm({ studentID: '', name: '', email: '', phone: '', totalCredits: 0 });
            fetchStudents();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch {
            setError(editingId ? 'خطأ في تحديث الطالب' : 'خطأ في إضافة الطالب');
        }
    };

    const handleEdit = (student) => {
        setEditingId(student.studentID);
        setForm({
            studentID: student.studentID,
            name: student.profile?.name || '',
            email: student.profile?.email || '',
            phone: student.profile?.phone || '',
            totalCredits: student.academicRecord?.totalCredits ?? 0
        });
    };

    const handleDelete = async (studentID) => {
        if (!window.confirm('هل تريد حذف هذا الطالب؟ لا يمكن التراجع عن هذا الإجراء')) {
            return;
        }
        try {
            await axios.delete(`/api/students/${studentID}`);
            setSuccessMessage('تم حذف الطالب بنجاح');
            fetchStudents();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch {
            setError('خطأ في حذف الطالب');
        }
    };

    

    const handleCancel = () => {
        setEditingId(null);
        setForm({ studentID: '', name: '', email: '', phone: '', totalCredits: 0 });
        setError('');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-blue-500 text-white py-4 shadow">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold">شؤون الطلاب - Student Affairs</h1>
                    <span className="text-sm opacity-80">Port 3001 · SA Service</span>
                </div>
            </header>

            <main className="container mx-auto px-4 py-6 flex-1">
                <div className="grid md:grid-cols-2 gap-6">
                    <section className="bg-white rounded-xl shadow p-4">
                        <h2 className="font-semibold mb-3 text-blue-600">
                            {editingId ? '✏️ تعديل بيانات الطالب' : '➕ إضافة طالب جديد'}
                        </h2>
                        {error && (
                            <div className="bg-red-100 text-red-700 px-3 py-2 rounded mb-3 text-sm">
                                {error}
                            </div>
                        )}
                        {successMessage && (
                            <div className="bg-green-100 text-green-700 px-3 py-2 rounded mb-3 text-sm">
                                {successMessage}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-sm mb-1">Student ID</label>
                                <input
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    value={form.studentID}
                                    onChange={(e) => setForm({ ...form, studentID: e.target.value })}
                                    disabled={editingId !== null}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">الاسم / Name</label>
                                <input
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">Email</label>
                                <input
                                    type="email"
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">Phone</label>
                                <input
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">إجمالي الساعات (Total Credits)</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="w-full border rounded px-3 py-2 text-sm"
                                    value={form.totalCredits}
                                    onChange={(e) => setForm({ ...form, totalCredits: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600 transition"
                                >
                                    {editingId ? 'تحديث الطالب' : 'حفظ الطالب'}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="flex-1 bg-gray-400 text-white px-4 py-2 rounded text-sm hover:bg-gray-500 transition"
                                    >
                                        إلغاء
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="bg-white rounded-xl shadow p-4">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="font-semibold text-blue-600">قائمة الطلاب</h2>
                            <button
                                onClick={fetchStudents}
                                className="text-xs bg-slate-100 px-3 py-1 rounded hover:bg-slate-200"
                            >
                                تحديث
                            </button>
                        </div>
                        {loading ? (
                            <p className="text-sm text-slate-500">جار تحميل الطلاب...</p>
                        ) : students.length === 0 ? (
                            <p className="text-sm text-slate-500">لا يوجد طلاب مسجلين حتى الآن.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm border">
                                    <thead className="bg-slate-100">
                                        <tr>
                                            <th className="p-2 border">ID</th>
                                            <th className="p-2 border">الاسم</th>
                                            <th className="p-2 border">الحالة المالية</th>
                                            <th className="p-2 border">الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((s) => (
                                            <tr key={s.studentID} className="hover:bg-slate-50">
                                                <td className="p-2 border">{s.studentID}</td>
                                                <td className="p-2 border">{s.profile?.name}</td>
                                                <td className="p-2 border text-xs">
                                                    {s.financialStatus?.paymentStatus || 'Pending'} ·{' '}
                                                    {s.financialStatus?.onHold ? 'On Hold' : 'Clear'}
                                                </td>
                                                <td className="p-2 border">
                                                    <div className="flex gap-2 items-center">
                                                        <button
                                                            onClick={() => handleEdit(s)}
                                                            className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs transition"
                                                        >
                                                            ✏️ تعديل
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(s.studentID)}
                                                            className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs transition"
                                                        >
                                                            🗑️ حذف
                                                        </button>
                                                        
                                                    </div>
                                                    
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default App;
