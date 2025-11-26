-- Script para verificar la estructura de la tabla perfil_usuario
\c "Finanzas-Personales"

-- Ver la estructura de la tabla
\d perfil_usuario

-- Ver todos los perfiles existentes
SELECT * FROM perfil_usuario;

-- Ver la relación con usuarios
SELECT 
    u.id, 
    u.nombre, 
    u.correo,
    p.telefono,
    p.direccion,
    p.fecha_nacimiento,
    p.ocupacion,
    p.genero,
    p.foto_perfil_url
FROM usuarios u
LEFT JOIN perfil_usuario p ON u.id = p.usuario_id
ORDER BY u.id;

