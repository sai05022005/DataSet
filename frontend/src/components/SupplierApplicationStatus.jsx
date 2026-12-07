import { useState } from 'react';
import { api } from '../api/client.js';
import { SupplierDetailsFields } from '../forms/SupplierDetailsFields.jsx';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { Button } from './Button.jsx';
import { Feedback, Resource } from './Feedback.jsx';

export function SupplierApplicationStatus({ role }) {
  const [revision, refresh] = useRevision();
  const result = useResource('/auth/supplier-application', { auth: true, revision });
  const [editing, setEditing] = useState(false);
  const action = useAction();

  function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () => {
      await api('/auth/supplier-application', { method: 'POST', auth: true, body });
      setEditing(false);
      refresh();
    });
  }

  return <Resource result={result} onRetry={refresh}>{({ application }) => {
    if (application?.status === 'approved') {
      return <p className="muted">Supplier application approved.{role === 'customer' && ' Sign out and back in to open My products.'}</p>;
    }
    if (application?.status === 'pending') {
      return <p className="muted">Your supplier application is pending admin review.</p>;
    }
    const rejected = application?.status === 'rejected';
    return <>
      {rejected && <div>
        <p><strong>Supplier application rejected</strong></p>
        <p className="muted">{application.reason}</p>
      </div>}
      {role === 'customer' && (editing ? <form className="stack" onSubmit={submit}>
        <Feedback error={action.error} />
        <SupplierDetailsFields details={application} />
        <div className="actions">
          <Button kind="primary" type="submit" disabled={action.busy}>Submit application</Button>
          <Button disabled={action.busy} onClick={() => setEditing(false)}>Cancel</Button>
        </div>
      </form> : <Button onClick={() => setEditing(true)}>{rejected ? 'Apply again' : 'Apply for supplier access'}</Button>)}
    </>;
  }}</Resource>;
}
