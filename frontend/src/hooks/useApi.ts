import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { Shipment, Warehouse, CustomsRecord, AuditLog } from '../types';

// Standardized fetch wrapper that injects Authorization headers
const useFetchHelper = () => {
  const { token, logout } = useAuth();

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    const res = await fetch(url, { ...options, headers });
    
    if (res.status === 401) {
      logout();
      throw new Error('Session expired. Please log in again.');
    }

    const json = await res.json();
    if (!json.success) {
      throw new Error(json.error?.message || 'API request failed');
    }

    return json.data;
  };

  return { fetchWithAuth };
};

// 1. KPI hooks
export const useGetKPIs = () => {
  const { fetchWithAuth } = useFetchHelper();
  return useQuery({
    queryKey: ['kpis'],
    queryFn: () => fetchWithAuth('/api/analytics/kpi'),
    refetchInterval: 10000 // Poll every 10s
  });
};

// 2. Infra Health telemetry
export const useGetInfraHealth = () => {
  const { fetchWithAuth } = useFetchHelper();
  return useQuery({
    queryKey: ['infra-health'],
    queryFn: () => fetchWithAuth('/api/metrics/health'),
    refetchInterval: 5000 // Poll every 5s for live dashboard look
  });
};

// 3. Shipment Hooks
export const useGetShipments = (filters: { search?: string; status?: string } = {}) => {
  const { fetchWithAuth } = useFetchHelper();
  const searchParams = new URLSearchParams();
  if (filters.search) searchParams.append('search', filters.search);
  if (filters.status) searchParams.append('status', filters.status);

  return useQuery({
    queryKey: ['shipments', filters],
    queryFn: () => fetchWithAuth(`/api/shipments?${searchParams.toString()}`)
  });
};

export const useGetShipment = (id: string | undefined) => {
  const { fetchWithAuth } = useFetchHelper();
  return useQuery({
    queryKey: ['shipment', id],
    queryFn: () => fetchWithAuth(`/api/shipments/${id}`),
    enabled: !!id
  });
};

export const useCreateShipment = () => {
  const { fetchWithAuth } = useFetchHelper();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newShipment: any) =>
      fetchWithAuth('/api/shipments', {
        method: 'POST',
        body: JSON.stringify(newShipment)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    }
  });
};

export const useUpdateShipmentStatus = () => {
  const { fetchWithAuth } = useFetchHelper();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, statusData }: { id: string; statusData: any }) =>
      fetchWithAuth(`/api/shipments/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(statusData)
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['shipment', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    }
  });
};

// 4. Warehouse Hooks
export const useGetWarehouses = () => {
  const { fetchWithAuth } = useFetchHelper();
  return useQuery<Warehouse[]>({
    queryKey: ['warehouses'],
    queryFn: () => fetchWithAuth('/api/warehouses')
  });
};

export const useUpdateWarehouse = () => {
  const { fetchWithAuth } = useFetchHelper();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, warehouseData }: { id: string; warehouseData: any }) =>
      fetchWithAuth(`/api/warehouses/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(warehouseData)
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse', variables.id] });
    }
  });
};

// 5. Customs Hooks
export const useGetCustomsRecords = (filters: { status?: string } = {}) => {
  const { fetchWithAuth } = useFetchHelper();
  const searchParams = new URLSearchParams();
  if (filters.status) searchParams.append('status', filters.status);

  return useQuery<CustomsRecord[]>({
    queryKey: ['customs-records', filters],
    queryFn: () => fetchWithAuth(`/api/customs?${searchParams.toString()}`)
  });
};

export const useUpdateCustomsStatus = () => {
  const { fetchWithAuth } = useFetchHelper();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, statusData }: { id: string; statusData: any }) =>
      fetchWithAuth(`/api/customs/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(statusData)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customs-records'] });
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    }
  });
};

// 6. Audit logs
export const useGetAuditLogs = () => {
  const { fetchWithAuth } = useFetchHelper();
  return useQuery<AuditLog[]>({
    queryKey: ['audit-logs'],
    queryFn: () => fetchWithAuth('/api/audit')
  });
};
