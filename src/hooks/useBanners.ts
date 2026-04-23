import { useQuery } from '@tanstack/react-query';
import { bannersService } from '../services/banners';

export function useBanners() {
  return useQuery({
    queryKey: ['banners'],
    queryFn: () => bannersService.list(),
  });
}
