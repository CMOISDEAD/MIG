import { JoinForm } from '@/components/form/join-form';
import { Map } from '@/components/map/map';

export default function Home() {
  return (
    <div className="relative w-full h-full flex-1 min-h-0">
      <Map />
      <JoinForm />
    </div>
  );
}
