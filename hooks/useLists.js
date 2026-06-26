import { useState, useCallback } from 'react';
import { useListStore }          from '../store/listStore';
import { useAuthStore }          from '../store/authStore';
import { getFamilyLists, createList, deleteList } from '../services/listService';

export const useLists = () => {
  const { lists, setLists, addList, removeList, setLoading, isLoading } =
    useListStore();
  const { user }    = useAuthStore();
  const [error, setError] = useState(null);

  const fetchLists = useCallback(async (familyId) => {
    if (!familyId) return;
    setLoading(true);
    try {
      const data = await getFamilyLists(familyId);
      setLists(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createNewList = useCallback(async (listData) => {
    try {
      const newList = await createList({ ...listData, currentUser: user });
      addList(newList);
      return { success: true, list: newList };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [user]);

  const removeList = useCallback(async (listId) => {
    try {
      await deleteList(listId);
      removeList(listId);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  return {
    lists,
    isLoading,
    error,
    fetchLists,
    createNewList,
    removeList,
  };
};