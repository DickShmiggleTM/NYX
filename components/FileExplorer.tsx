import React, { useState } from 'react';
import type { FileSystemNode } from '../types';

const initialFileSystem: FileSystemNode = {
  id: 'root',
  name: '~',
  type: 'folder',
  children: [
    { id: '1', name: 'logs', type: 'folder', children: [
        { id: '1-1', name: 'access.log', type: 'file' },
        { id: '1-2', name: 'error.log', type: 'file' },
    ]},
    { id: '2', name: 'tools', type: 'folder', children: [
        { id: '2-1', name: 'nmap.sh', type: 'file' },
        { id: '2-2', name: 'metasploit.rc', type: 'file' },
    ]},
    { id: '3', name: 'passwords.txt.bak', type: 'file' },
    { id: '4', name: 'README.md', type: 'file' },
  ],
};

const findNodeAndParent = (root: FileSystemNode, id: string, parent: FileSystemNode | null = null): { node: FileSystemNode | null, parent: FileSystemNode | null } => {
    if (root.id === id) return { node: root, parent };
    if (root.type === 'folder' && root.children) {
        for (const child of root.children) {
            const result = findNodeAndParent(child, id, root);
            if (result.node) return result;
        }
    }
    return { node: null, parent: null };
};

const FileNode: React.FC<{ node: FileSystemNode; level: number; onUpdate: (id: string, name: string) => void; onDelete: (id: string) => void; }> = ({ node, level, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(node.name);

    const handleRename = () => {
        if (name.trim() && name !== node.name) {
            onUpdate(node.id, name.trim());
        }
        setIsEditing(false);
    };

    return (
        <div className="flex items-center gap-2 hover:bg-[var(--button-hover-bg-color)] p-1 rounded-sm">
            <span style={{ paddingLeft: `${level * 20}px` }}>{node.type === 'folder' ? '🗂️' : '📄'}</span>
            {isEditing ? (
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={handleRename}
                    onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                    className="bg-[var(--input-bg-color)] border border-[var(--border-color)] px-1 flex-grow"
                    autoFocus
                />
            ) : (
                <span className="flex-grow truncate cursor-pointer" onDoubleClick={() => setIsEditing(true)}>{node.name}</span>
            )}
            <button onClick={() => setIsEditing(true)} title="Rename" className="text-xs">✏️</button>
            <button onClick={() => onDelete(node.id)} title="Delete" className="text-xs">🗑️</button>
        </div>
    );
};

const FolderNode: React.FC<{ node: FileSystemNode; level: number; onUpdate: Function; onDelete: Function; onAdd: Function; }> = ({ node, level, onUpdate, onDelete, onAdd }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div>
            <div className="flex items-center">
                <FileNode node={node} level={level} onUpdate={(id, name) => onUpdate(id, name)} onDelete={(id) => onDelete(id)} />
                <button onClick={() => setIsOpen(!isOpen)} className="text-xs px-2">{isOpen ? '[-]' : '[+]'}</button>
                <button onClick={() => onAdd(node.id, 'file')} title="New File" className="text-xs">📄+</button>
                <button onClick={() => onAdd(node.id, 'folder')} title="New Folder" className="text-xs">🗂️+</button>
            </div>
            {isOpen && node.children && (
                 <div>
                    {node.children.map(child => (
                        <NodeTree key={child.id} node={child} level={level + 1} onUpdate={onUpdate} onDelete={onDelete} onAdd={onAdd} />
                    ))}
                </div>
            )}
        </div>
    );
};

const NodeTree: React.FC<{ node: FileSystemNode; level: number; onUpdate: Function; onDelete: Function; onAdd: Function; }> = ({ node, ...props }) => {
    if (node.type === 'folder') {
        return <FolderNode node={node} {...props} />;
    }
    return <FileNode node={node} level={props.level} onUpdate={(id, name) => props.onUpdate(id, name)} onDelete={(id) => props.onDelete(id)} />;
};

export const FileExplorer: React.FC = () => {
    const [fileSystem, setFileSystem] = useState<FileSystemNode>(initialFileSystem);

    const updateNode = (id: string, name: string) => {
        setFileSystem(prevRoot => {
            const newRoot = JSON.parse(JSON.stringify(prevRoot));
            const { node } = findNodeAndParent(newRoot, id);
            if (node) node.name = name;
            return newRoot;
        });
    };
    
    const deleteNode = (id: string) => {
        if (id === 'root') return; // Cannot delete root
        setFileSystem(prevRoot => {
            const newRoot = JSON.parse(JSON.stringify(prevRoot));
            const { parent } = findNodeAndParent(newRoot, id);
            if (parent && parent.children) {
                parent.children = parent.children.filter(child => child.id !== id);
            }
            return newRoot;
        });
    };
    
    const addNode = (parentId: string, type: 'file' | 'folder') => {
        setFileSystem(prevRoot => {
            const newRoot = JSON.parse(JSON.stringify(prevRoot));
            const { node: parent } = findNodeAndParent(newRoot, parentId);
            if (parent && parent.type === 'folder') {
                if (!parent.children) parent.children = [];
                const newNode: FileSystemNode = {
                    id: String(Date.now()),
                    name: type === 'file' ? 'new_file.txt' : 'new_folder',
                    type,
                    children: type === 'folder' ? [] : undefined,
                };
                parent.children.push(newNode);
            }
            return newRoot;
        });
    };

    return (
        <div className="h-full w-full overflow-auto text-sm">
            <NodeTree node={fileSystem} level={0} onUpdate={updateNode} onDelete={deleteNode} onAdd={addNode} />
        </div>
    );
};
