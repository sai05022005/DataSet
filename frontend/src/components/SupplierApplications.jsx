import { useState } from 'react';
import { api } from '../api/client.js';
import { useAction } from '../hooks/useAction.js';
import { useResource } from '../hooks/useResource.js';
import { useRevision } from '../hooks/useRevision.js';
import { Button } from './Button.jsx';
import { Feedback, Resource } from './Feedback.jsx';
import { Modal } from './Modal.jsx';

export function SupplierApplications() {
  const [revision, refresh] = useRevision();
  const result = useResource('/auth/supplier-applications', { auth: true, revision });
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');

  return <section className="panel" aria-labelledby="supplier-applications-title">
    <h3 id="supplier-applications-title">Supplier applications</h3>
    <p className="status" role="status">{notice}</p>
    <Resource result={result} onRetry={refresh}>{(applications) => applications.length ? applications.map((application) => (
      <div className="row" key={application.id}>
        <div>
          <strong>{application.businessName}</strong>
          <p className="muted">{application.applicant.name} · {application.applicant.email}</p>
        </div>
        <span className="tag">{application.status}</span>
        <Button onClick={() => setSelected(application)}>{application.status === 'pending' ? 'Review' : 'View details'}</Button>
      </div>
    )) : <p className="muted">No supplier applications yet.</p>}</Resource>
    {selected && <Modal title="Supplier application" onClose={() => setSelected(null)}>
      <ApplicationReview application={selected} onReviewed={(status) => {
        setNotice(selected.businessName + ' application ' + status + '.');
        setSelected(null);
        refresh();
      }} />
    </Modal>}
  </section>;
}

function ApplicationReview({ application, onReviewed }) {
  const [rejecting, setRejecting] = useState(false);
  const action = useAction();

  function review(status, reason) {
    action.run(async () => {
      await api('/auth/supplier-applications/' + application.id, {
        method: 'PATCH', auth: true, body: { status, reason },
      });
      onReviewed(status);
    });
  }

  return <div className="stack">
    <h3>{application.businessName}</h3>
    <span className="tag">{application.status}</span>
    <p><strong>Contact</strong><br />{application.applicant.name} · {application.applicant.email}<br />{application.phone}</p>
    <p className="application-detail"><strong>Business address</strong><br />{application.businessAddress}</p>
    <p className="application-detail"><strong>Products offered</strong><br />{application.productsOffered}</p>
    {application.reason && <p><strong>Rejection reason</strong><br />{application.reason}</p>}
    <Feedback error={action.error} />
    {application.status === 'pending' && (rejecting ? <form className="stack" onSubmit={(event) => {
      event.preventDefault();
      review('rejected', new FormData(event.currentTarget).get('reason'));
    }}>
      <label>Reason for rejection<textarea name="reason" rows="3" maxLength={500} required /></label>
      <div className="actions">
        <Button kind="danger" type="submit" disabled={action.busy}>Reject application</Button>
        <Button disabled={action.busy} onClick={() => setRejecting(false)}>Back</Button>
      </div>
    </form> : <div className="actions">
      <Button kind="primary" disabled={action.busy} onClick={() => review('approved')}>Approve supplier</Button>
      <Button kind="danger" disabled={action.busy} onClick={() => setRejecting(true)}>Reject</Button>
    </div>)}
  </div>;
}
