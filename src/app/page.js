import { redirect } from 'next/navigation';

export default function Page() {
  // Redirige la raíz a la página de inicio de sesión
  redirect('/login');
}
