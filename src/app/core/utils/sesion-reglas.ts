import { Rol } from '../models/auth.models';
import { AccionSesion, Disponibilidad, DiaSemana, TutorDisponible } from '../models/sesion.models';
import { EstadoSesion } from '../models/tutoria.models';

export const HORAS_MIN_CANCELACION = 2;
export const DURACION_MIN = 30;
export const DURACION_MAX = 180;

const DIAS_JS: readonly DiaSemana[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];


export function accionesPermitidas(rol: Rol | null, estado: EstadoSesion): AccionSesion[] {
  if (rol === 'TUTOR') {
    switch (estado) {
      case 'SOLICITADA':
        return ['aceptar', 'rechazar', 'cancelar'];
      case 'ACEPTADA':
        return ['iniciar', 'cancelar'];
      case 'EN_CURSO':
        return ['concluir'];
      default:
        return [];
    }
  }
  if (rol === 'ESTUDIANTE') {
    return estado === 'SOLICITADA' || estado === 'ACEPTADA' ? ['cancelar'] : [];
  }
  return [];
}

export function msParaInicio(fechaHoraIso: string, ahora: Date = new Date()): number {
  return new Date(fechaHoraIso).getTime() - ahora.getTime();
}

export function puedeCancelarPorTiempo(fechaHoraIso: string, ahora: Date = new Date()): boolean {
  return msParaInicio(fechaHoraIso, ahora) >= HORAS_MIN_CANCELACION * 60 * 60 * 1000;
}

export function combinarFechaHora(fecha: string, hora: string): string {
  const h = hora.length === 5 ? `${hora}:00` : hora;
  return `${fecha}T${h}`;
}

export function fechaLocal(fecha: string, hora: string): Date | null {
  if (!fecha || !hora) {
    return null;
  }
  const d = new Date(combinarFechaHora(fecha, hora));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function aMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}


export function cabeEnDisponibilidad(tutor: TutorDisponible, inicio: Date, duracionMin: number): boolean {
  const dia = DIAS_JS[inicio.getDay()];
  const ini = inicio.getHours() * 60 + inicio.getMinutes();
  const fin = ini + duracionMin;
  if (fin > 24 * 60) {
    return false;
  }
  return tutor.bloques.some(
    (b) => b.diaSemana === dia && ini >= aMinutos(b.horaInicio) && fin <= aMinutos(b.horaFin),
  );
}

export function agruparTutores(bloques: Disponibilidad[]): TutorDisponible[] {
  const mapa = new Map<number, TutorDisponible>();
  for (const b of bloques) {
    if (!b.estaActivo) {
      continue;
    }
    const actual = mapa.get(b.tutorId) ?? { id: b.tutorId, nombre: b.tutorNombre, bloques: [] };
    actual.bloques.push(b);
    mapa.set(b.tutorId, actual);
  }
  return [...mapa.values()].sort((a, b) => a.nombre.localeCompare(b.nombre));
}
