import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Register() {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register(username.trim(), password, displayName.trim() || username.trim());
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '註冊失敗');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="h-full flex items-center justify-center bg-line-wall">
      <form
        onSubmit={onSubmit}
        className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm space-y-4"
      >
        <div className="text-center">
          <div className="text-3xl font-bold text-line-green">LineChat</div>
          <div className="text-sm text-slate-500 mt-1">建立新帳號</div>
        </div>

        <input
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-line-green"
          placeholder="帳號 (3 字以上)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
        <input
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-line-green"
          placeholder="顯示名稱"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <input
          type="password"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-line-green"
          placeholder="密碼 (4 字以上)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <div className="text-red-500 text-sm">{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-line-green text-white rounded-lg py-2 font-semibold hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? '註冊中…' : '註冊'}
        </button>

        <div className="text-center text-sm text-slate-500">
          已有帳號?{' '}
          <Link to="/login" className="text-line-green font-semibold">
            返回登入
          </Link>
        </div>
      </form>
    </div>
  );
}
