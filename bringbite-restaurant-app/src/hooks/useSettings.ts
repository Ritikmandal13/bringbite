import { useCallback } from 'react';
import { useFetch } from './useFetch';
import { useApi } from './useApi';
import { settingsService } from '../services/settings.service';

/**
 * useSettings - Restaurant settings management
 *
 * Usage:
 *   const { settings, updateSettings, toggleStatus } = useSettings();
 */
export function useSettings() {
  const { data: settings, loading, error, refetch } = useFetch(
    () => settingsService.getSettings()
  );

  const { data: bankDetails, loading: bankLoading, refetch: refetchBank } = useFetch(
    () => settingsService.getBankDetails()
  );

  const { loading: saving, execute: saveSettings } = useApi(
    (data: any) => settingsService.updateSettings(data)
  );

  const { loading: savingBank, execute: saveBankDetails } = useApi(
    (data: any) => settingsService.updateBankDetails(data)
  );

  const { loading: toggling, execute: toggleStatus } = useApi(
    (isOpen: boolean) => settingsService.toggleStatus(isOpen)
  );

  const handleSave = useCallback(async (data: any) => {
    const result = await saveSettings(data);
    if (result) refetch();
    return result;
  }, [saveSettings, refetch]);

  const handleSaveBank = useCallback(async (data: any) => {
    const result = await saveBankDetails(data);
    if (result) refetchBank();
    return result;
  }, [saveBankDetails, refetchBank]);

  const handleToggle = useCallback(async (isOpen: boolean) => {
    const result = await toggleStatus(isOpen);
    if (result) refetch();
    return result;
  }, [toggleStatus, refetch]);

  return {
    settings,
    bankDetails,
    loading: loading || bankLoading,
    error,
    saving,
    savingBank,
    toggling,
    updateSettings: handleSave,
    updateBankDetails: handleSaveBank,
    toggleStatus: handleToggle,
    refetch,
  };
}
