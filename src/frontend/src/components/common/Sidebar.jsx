import React from 'react';

const Sidebar = ({ items, activeItem, onItemClick }) => {
  return (
    <aside className="sidebar">
      <ul className="sidebar-nav">
        {items.map((item) => (
          <li key={item.id} className="sidebar-nav-item">
            <a
              href="#"
              className={`sidebar-nav-link ${activeItem === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onItemClick(item.id);
              }}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-text">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;
