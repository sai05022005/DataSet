import { api } from '../api/client.js';
import { Button } from '../components/Button.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { useAction } from '../hooks/useAction.js';

export function CategoryForm({ onCreated }) {
  const action = useAction();
  return <form className="stack" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    action.run(async () => {
      const category = await api('/categories', { method: 'POST', auth: true, body });
      form.reset();
      onCreated(category);
    });
  }}>
    <Feedback error={action.error} />
    <div className="fields">
      <label>Category name<input name="name" required /></label>
      <label>Description<input name="description" required /></label>
    </div>
    <div className="actions"><Button type="submit" disabled={action.busy}>Create category</Button></div>
  </form>;
}
