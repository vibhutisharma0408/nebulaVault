import React, { useState, useEffect, useRef } from 'react';
import { Box, TextField, Button, List, ListItem, ListItemText, Typography, Paper, IconButton, CircularProgress } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { ref, onValue, off, remove, update } from 'firebase/database';
import { db } from '../firebase';
import { Universe, UniverseItem, UniverseState } from '../types';

interface UniverseTabProps {
  universe: Universe;
  isActive: boolean;
  isFrozen: boolean;
  onUpdateState: (newState: Partial<UniverseState>) => void;
  onAddItem: (title: string, description: string) => void;
}

const UniverseTab: React.FC<UniverseTabProps> = ({
  universe,
  isActive,
  isFrozen,
  onUpdateState,
  onAddItem,
}) => {
  const [items, setItems] = useState<Record<string, UniverseItem>>({});
  const [loading, setLoading] = useState(true);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDescription, setNewItemDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const itemsRef = useRef<Record<string, UniverseItem>>({});
  const bufferRef = useRef<Record<string, UniverseItem>>({});
  const listRef = useRef<HTMLDivElement>(null);

  // Load items from Firebase
  useEffect(() => {
    if (!isActive) return;

    const itemsQuery = ref(db, `universes/${universe}`);
    setLoading(true);

    const handleValueChange = (snapshot: any) => {
      const data = snapshot.val() || {};
      itemsRef.current = data;
      
      if (isFrozen) {
        // Store updates in buffer when frozen
        bufferRef.current = { ...bufferRef.current, ...data };
      } else {
        // Apply updates directly when not frozen
        setItems(data);
      }
      setLoading(false);
    };

    onValue(itemsQuery, handleValueChange);

    return () => {
      off(itemsQuery, 'value', handleValueChange);
    };
  }, [universe, isActive, isFrozen]);

  // Handle frozen state changes
  useEffect(() => {
    if (!isFrozen && Object.keys(bufferRef.current).length > 0) {
      // Apply all buffered changes when unfreezing
      setItems(prev => ({
        ...prev,
        ...bufferRef.current,
      }));
      bufferRef.current = {};
    }
  }, [isFrozen]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    
    onAddItem(newItemTitle.trim(), newItemDescription.trim());
    setNewItemTitle('');
    setNewItemDescription('');
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await remove(ref(db, `universes/${universe}/${id}`));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const startEditing = (id: string, item: UniverseItem) => {
    setEditingId(id);
    setEditTitle(item.title);
    setEditDescription(item.description);
  };

  const handleUpdateItem = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    try {
      await update(ref(db, `universes/${universe}/${id}`), {
        title: editTitle,
        description: editDescription,
        updatedAt: Date.now(),
      });
      setEditingId(null);
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const handleScroll = () => {
    if (listRef.current) {
      onUpdateState({
        scrollPosition: listRef.current.scrollTop,
      });
    }
  };

  // Restore scroll position when tab becomes active
  useEffect(() => {
    if (isActive && listRef.current) {
      listRef.current.scrollTop = 0; // Reset to top for now, can be enhanced to remember position
    }
  }, [isActive]);

  const sortedItems = Object.entries(items)
    .sort(([, a], [, b]) => b.createdAt - a.createdAt);

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <form onSubmit={handleAddItem}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Title"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              fullWidth
              required
              variant="outlined"
              size="small"
            />
            <TextField
              label="Description"
              value={newItemDescription}
              onChange={(e) => setNewItemDescription(e.target.value)}
              fullWidth
              multiline
              rows={2}
              variant="outlined"
              size="small"
            />
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              disabled={loading}
            >
              Add {universe.slice(0, -1)}
            </Button>
          </Box>
        </form>
      </Paper>

      <Paper elevation={3}>
        <Box
          ref={listRef}
          onScroll={handleScroll}
          sx={{
            maxHeight: '60vh',
            overflowY: 'auto',
            position: 'relative',
          }}
        >
          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : sortedItems.length === 0 ? (
            <Box p={4} textAlign="center">
              <Typography color="textSecondary">
                No {universe} found. Add your first one!
              </Typography>
            </Box>
          ) : (
            <List>
              {sortedItems.map(([id, item]) => (
                <ListItem
                  key={id}
                  divider
                  sx={{
                    opacity: isFrozen ? 0.7 : 1,
                    transition: 'opacity 0.3s',
                  }}
                >
                  {editingId === id ? (
                    <Box width="100%">
                      <form onSubmit={(e) => handleUpdateItem(e, id)}>
                        <Box display="flex" flexDirection="column" gap={1} width="100%">
                          <TextField
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            fullWidth
                            required
                            size="small"
                            sx={{ mb: 1 }}
                          />
                          <TextField
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            fullWidth
                            multiline
                            rows={2}
                            size="small"
                            sx={{ mb: 1 }}
                          />
                          <Box display="flex" gap={1} justifyContent="flex-end">
                            <Button
                              size="small"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              variant="contained"
                              color="primary"
                              size="small"
                            >
                              Save
                            </Button>
                          </Box>
                        </Box>
                      </form>
                    </Box>
                  ) : (
                    <Box width="100%" display="flex" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="subtitle1">{item.title}</Typography>
                        {item.description && (
                          <Typography variant="body2" color="textSecondary">
                            {item.description}
                          </Typography>
                        )}
                        <Typography variant="caption" color="textSecondary">
                          {new Date(item.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => startEditing(id, item)}
                          disabled={isFrozen}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteItem(id)}
                          disabled={isFrozen}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  )}
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default UniverseTab;
