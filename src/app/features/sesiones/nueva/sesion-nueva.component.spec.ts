import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { Disponibilidad, Materia, PaginaResponse } from '../../../core/models/sesion.models';
import { Sesion } from '../../../core/models/tutoria.models';
import { DisponibilidadService } from '../../../core/services/disponibilidad.service';
import { MateriaService } from '../../../core/services/materia.service';
import { SesionService } from '../../../core/services/sesion.service';
import { SesionNuevaComponent } from './sesion-nueva.component';

const MATERIA: Materia = {
  id: 1,
  codigoMateria: 'IF0011',
  nombreMateria: 'Redes de Computadoras II',
  carrera: 'Informática',
  creditos: 4,
};

const PAGINA: PaginaResponse<Materia> = {
  contenido: [MATERIA],
  pagina: 0,
  tamano: 50,
  totalElementos: 1,
  totalPaginas: 1,
};

const BLOQUE: Disponibilidad = {
  id: 1,
  tutorId: 2,
  tutorNombre: 'Tutor Uno',
  diaSemana: 'MONDAY',
  horaInicio: '08:00:00',
  horaFin: '10:00:00',
  estaActivo: true,
};

describe('SesionNuevaComponent (modalidad)', () => {
  let fixture: ComponentFixture<SesionNuevaComponent>;
  let componente: SesionNuevaComponent;
  let solicitar: jasmine.Spy;

  beforeEach(() => {
    solicitar = jasmine.createSpy('solicitar').and.returnValue(of({} as Sesion));

    TestBed.configureTestingModule({
      imports: [SesionNuevaComponent],
      providers: [
        provideRouter([]),
        provideTranslateService({ lang: 'es', fallbackLang: 'es' }),
        { provide: SesionService, useValue: { solicitar } },
        { provide: MateriaService, useValue: { listar: () => of(PAGINA) } },
        { provide: DisponibilidadService, useValue: { listarActivas: () => of([BLOQUE]) } },
      ],
    });

    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);

    fixture = TestBed.createComponent(SesionNuevaComponent);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** Llena todos los campos obligatorios menos la modalidad. */
  function llenarSinModalidad(): void {
    componente.form.patchValue({
      materiaId: 1,
      tutorId: 2,
      fecha: '2099-01-05',
      hora: '09:00',
      duracionMinutos: 60,
    });
  }

  it('ofrece las modalidades VIRTUAL y PRESENCIAL en el formulario', () => {
    const opciones = fixture.nativeElement.querySelectorAll('#reserva-modalidad option');
    // La primera opción es "Seleccione…"; las otras dos son las modalidades.
    expect(opciones.length).toBe(3);
    expect(componente.modalidades).toEqual(['VIRTUAL', 'PRESENCIAL']);
  });

  it('la modalidad es obligatoria: no envía la solicitud si falta', () => {
    llenarSinModalidad();
    expect(componente.form.controls.modalidad.hasError('required')).toBeTrue();

    componente.enviar();

    expect(componente.form.invalid).toBeTrue();
    expect(solicitar).not.toHaveBeenCalled();
  });

  it('envía modalidad PRESENCIAL cuando se elige esa opción', () => {
    llenarSinModalidad();
    componente.form.controls.modalidad.setValue('PRESENCIAL');

    componente.enviar();

    expect(solicitar).toHaveBeenCalledTimes(1);
    expect(solicitar.calls.mostRecent().args[0].modalidad).toBe('PRESENCIAL');
  });

  it('envía modalidad VIRTUAL cuando se elige esa opción', () => {
    llenarSinModalidad();
    componente.form.controls.modalidad.setValue('VIRTUAL');

    componente.enviar();

    expect(solicitar).toHaveBeenCalledTimes(1);
    expect(solicitar.calls.mostRecent().args[0].modalidad).toBe('VIRTUAL');
  });
});
