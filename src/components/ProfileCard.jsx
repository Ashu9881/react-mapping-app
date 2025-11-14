import React from 'react';
export default function ProfileCard({ item, onSelect, onShowMap, onEdit, onDelete }) {
  return (
    <div className='card'>
      <img src={item.avatar} alt='' className='avatar' />
      <div className='meta'>
        <div className='name'>{item.name}</div>
        <div className='sub'>{item.title} • {item.location}</div>
        <div className='bio'>{item.bio}</div>
        <div className='row'>
          <button className='btn' onClick={() => onSelect(item)}>Details</button>
          <button className='btn primary' onClick={() => onShowMap(item)}>Summary</button>
        </div>
        <div className='row small'>
          <button className='link' onClick={() => onEdit(item)}>Edit</button>
          <button className='link danger' onClick={() => onDelete(item.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
