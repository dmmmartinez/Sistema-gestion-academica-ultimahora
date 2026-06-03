import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function seedAdmin() {
  const password = 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  const { data, error } = await supabase
    .from('usuarios')
    .upsert([
      {
        username: 'admin1',
        password_hash: passwordHash,
        role: 'Administrador'
      }
    ])
    .select();

  if (error) {
    console.error('Error:', error);
    process.exit(1);
  }

  console.log('✅ Usuario administrador creado:');
  console.log('   Usuario: admin1');
  console.log('   Contraseña: admin123');
  console.log('   Role: Administrador');
  console.log('\n⚠️  ¡Cambia la contraseña después del primer inicio de sesión!');
}

seedAdmin();
