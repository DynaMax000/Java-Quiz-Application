import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, FileText, Search, X, Copy, ClipboardList, Edit2, Check } from 'lucide-react';
import { questionBankAPI } from '../api/api';
import { notify } from '../components/Notification';
import ConfirmDialog from '../components/ConfirmDialog';
import { useDebounce } from '../hooks';
import { useDocumentTitle } from '../utils/accessibility';

export default function QuestionBank() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ text: '', type: 'MULTIPLE_CHOICE', options: ['', '', '', ''], correctAnswer: '', marks: 1 });
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
  const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();
  const debouncedSearch = useDebounce(search, 250);

  useDocumentTitle('Question Bank');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const res = await questionBankAPI.list();
      setItems(res.data);
    } catch (e) {
      notify.error('Failed to load question bank');
    } finally {
      setLoading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await questionBankAPI.create({ ...form });
      setForm({ text: '', type: 'MULTIPLE_CHOICE', options: ['', '', '', ''], correctAnswer: '', marks: 1 });
      await load();
      notify.success('Question added to bank');
    } catch (e) {
      notify.error(e.response?.data?.error || 'Failed to add question');
    }
  };

  const filtered = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return items.filter(i => i.question?.text?.toLowerCase().includes(q));
  }, [items, debouncedSearch]);

  const remove = async (id) => {
    try {
      await questionBankAPI.delete(id);
      setItems(prev => prev.filter(i => i.id !== id));
      notify.success('Question removed');
    } catch (e) {
      notify.error('Failed to delete question');
    }
  };

  const addToNewQuiz = (item) => {
    navigate('/teacher/quiz/create', { state: { addQuestions: [item.question] } });
  };

  const copyToClipboard = async (item) => {
    try {
      await navigator.clipboard.writeText(item.question.text + '\nAnswer: ' + item.question.correctAnswer);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1200);
    } catch (e) {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><ClipboardList className="w-6 h-6 text-indigo-600"/> Question Bank</h1>
          <button onClick={() => navigate('/teacher/dashboard')} className="text-indigo-600 hover:text-indigo-800 font-semibold">Back to Dashboard</button>
        </div>

        {/* Add Question */}
        <form onSubmit={save} className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Add to Bank</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Question Text</label>
              <textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" rows="2" required/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none">
                <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                <option value="TRUE_FALSE">True/False</option>
                <option value="SHORT_ANSWER">Short Answer</option>
              </select>
            </div>
            {form.type === 'MULTIPLE_CHOICE' && (
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                {form.options.map((opt, idx) => (
                  <input key={idx} value={opt} onChange={e => {
                    const next = [...form.options];
                    next[idx] = e.target.value;
                    setForm({ ...form, options: next });
                  }} placeholder={`Option ${String.fromCharCode(65+idx)}`} className="px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"/>
                ))}
              </div>
            )}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Correct Answer</label>
              <input value={form.correctAnswer} onChange={e => setForm({ ...form, correctAnswer: e.target.value })} className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required/>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Marks</label>
              <input type="number" min="1" value={form.marks} onChange={e => setForm({ ...form, marks: parseInt(e.target.value)||1 })} className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"/>
            </div>
          </div>
          <div className="mt-3">
            <button type="submit" className="inline-flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 text-white px-5 py-2 rounded-lg hover:from-indigo-700 hover:to-purple-700 font-semibold"><Plus className="w-4 h-4"/> Add Question</button>
          </div>
        </form>

        {/* Search */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-gray-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search question text..." className="flex-1 px-2 py-1.5 outline-none"/>
          {search && <button onClick={()=>setSearch('')} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5"/></button>}
        </div>

        {/* List */}
        <div className="grid grid-cols-1 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4 flex justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-4 h-4 text-indigo-600"/>
                  <h3 className="font-semibold text-gray-800">{item.question?.text}</h3>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="mr-3">Type: {item.question?.type}</span>
                  <span>Marks: {item.question?.marks}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button onClick={()=>addToNewQuiz(item)} className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-medium"><ClipboardList className="w-4 h-4"/> Add to Quiz</button>
                <button onClick={()=>copyToClipboard(item)} className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-medium">
                  {copiedId === item.id ? (<><Check className="w-4 h-4"/> Copied</>) : (<><Copy className="w-4 h-4"/> Copy</>)}
                </button>
                <button onClick={()=>setConfirmDelete({isOpen:true,id:item.id})} className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg font-medium"><Trash2 className="w-4 h-4"/> Delete</button>
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <div className="text-center text-gray-500 py-8">No questions in your bank yet</div>
          )}
        </div>
      </div>

      <ConfirmDialog isOpen={confirmDelete.isOpen} onClose={()=>setConfirmDelete({isOpen:false,id:null})} onConfirm={()=>{ remove(confirmDelete.id); setConfirmDelete({isOpen:false,id:null}); }} title="Delete question?" message="This will remove the question from your bank." type="danger" confirmText="Delete" cancelText="Cancel"/>
    </div>
  );
}
