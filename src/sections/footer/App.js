"use client";
import React from 'react';
import columns from './links.json';

// Footer content is kept in links.json so labels and destinations are easy to edit.
export default function App() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <nav aria-label="Footer navigation">
          <div className="footer-columns">
            {columns.map(column => (
              <div className={column.title === 'Social' ? 'social' : ''} key={column.title}>
                <p className="column-title">{column.title}</p>
                <ul>
                  {column.links.map(link => {
                    const href = link.url;
                    const icon = link.icon && <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{__html: link.icon}} />;
                    const anchor = <a href={href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined}>
                      {column.title === 'Social' && icon}
                      {link.label}
                      {column.title !== 'Social' && icon}
                    </a>;
                    return <li key={link.label}>{column.title === 'Social' ? anchor : <div className="link-row">{anchor}</div>}</li>;
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>
        <div className="copyright"><p>© 2026 FaceGuard Attendance System. All rights reserved.</p></div>
      </div>
    </footer>
  );
}
