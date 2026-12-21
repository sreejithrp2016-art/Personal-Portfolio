import { useEffect } from 'react';

export default function CaseStudyModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close Modal">
          &times;
        </button>
        <span className="card-label">{project.eyebrow}</span>
        <h3 className="card-title" id="modal-title" style={{ fontSize: '1.7rem' }}>
          {project.title}
        </h3>
        <p className="card-text" style={{ marginBottom: '18px' }}>
          {project.desc}
        </p>
        <h4 style={{ marginBottom: '10px', fontSize: '1rem' }}>Testing Coverage</h4>
        <ul className="timeline-list" style={{ marginBottom: '20px' }}>
          {project.coverage.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h4 style={{ marginBottom: '10px', fontSize: '1rem' }}>Tools Used</h4>
        <div className="project-tools">
          {project.tools.map((t) => (
            <span className="tool-pill" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
