// Input validation rules and formatting masks

export const validateEmail = (email) => {
  if (!email) return 'E-mail é obrigatório.';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return 'Formato de e-mail inválido.';
  return null;
};

export const validateCPF = (cpf) => {
  if (!cpf) return 'CPF é obrigatório.';
  const clean = cpf.replace(/[^\d]/g, '');
  if (clean.length !== 11) return 'CPF deve conter exatamente 11 dígitos.';
  
  // Eliminate known invalid CPFs
  if (/^(\d)\1{10}$/.test(clean)) return 'CPF inválido.';
  
  // Calculate first digit
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean.charAt(i)) * (10 - i);
  }
  let rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(clean.charAt(9))) return 'CPF inválido.';
  
  // Calculate second digit
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(clean.charAt(i)) * (11 - i);
  }
  rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(clean.charAt(10))) return 'CPF inválido.';
  
  return null;
};

export const validatePhone = (phone) => {
  if (!phone) return 'Telefone é obrigatório.';
  const clean = phone.replace(/[^\d]/g, '');
  if (clean.length < 10 || clean.length > 11) {
    return 'Telefone deve conter 10 ou 11 dígitos (DDD + número).';
  }
  return null;
};

export const validateDate = (dob) => {
  if (!dob) return 'Data de nascimento é obrigatória.';
  const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  if (!regex.test(dob)) return 'Formato de data inválido (DD/MM/AAAA).';
  
  const [, day, month, year] = dob.match(regex).map(Number);
  if (month < 1 || month > 12) return 'Mês inválido.';
  
  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) return 'Dia inválido para o mês informado.';
  
  const currentYear = new Date().getFullYear();
  if (year < 1920 || year > currentYear) return 'Ano de nascimento inválido.';

  // Check age (min 16)
  const today = new Date();
  const birthDate = new Date(year, month - 1, day);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  if (age < 16) return 'Você deve ter pelo menos 16 anos para se cadastrar.';
  
  return null;
};

// Formatting Masks
export const maskCPF = (value) => {
  const clean = value.replace(/[^\d]/g, '');
  return clean
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
    .substring(0, 14);
};

export const maskPhone = (value) => {
  const clean = value.replace(/[^\d]/g, '');
  if (clean.length <= 10) {
    return clean
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2')
      .substring(0, 14);
  }
  return clean
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .substring(0, 15);
};

export const maskDate = (value) => {
  const clean = value.replace(/[^\d]/g, '');
  return clean
    .replace(/^(\d{2})(\d)/, '$1/$2')
    .replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3')
    .substring(0, 10);
};

export const maskCardNumber = (value) => {
  const clean = value.replace(/[^\d]/g, '');
  return clean
    .replace(/(\d{4})/g, '$1 ')
    .trim()
    .substring(0, 19);
};

export const maskExpiry = (value) => {
  const clean = value.replace(/[^\d]/g, '');
  return clean
    .replace(/^(\d{2})(\d)/, '$1/$2')
    .substring(0, 5);
};
