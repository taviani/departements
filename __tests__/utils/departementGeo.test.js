import { loadLocationDepartments } from '../../utils/locationData';
import { findDepartementCodeAt } from '../../utils/departementGeo';
import prefectures from '../../data/prefectures.json';

describe('departementGeo', () => {
  it('includes every outer ring in the department bounds', () => {
    for (const { bounds, polygons } of loadLocationDepartments()) {
      const [west, south, east, north] = bounds;
      for (const [outer] of polygons) {
        expect(outer.every(([lon, lat]) =>
          west <= lon && lon <= east && south <= lat && lat <= north
        )).toBe(true);
      }
    }
  });

  it('resolves Paris to department 75', () => {
    expect(findDepartementCodeAt(48.8566, 2.3522)).toBe('75');
  });

  it('resolves Lyon to department 69', () => {
    expect(findDepartementCodeAt(45.764, 4.8357)).toBe('69');
  });

  it('resolves Brittany prefectures including coastal MultiPolygons', () => {
    expect(findDepartementCodeAt(48.514, -2.765)).toBe('22');
    expect(findDepartementCodeAt(47.996, -4.102)).toBe('29');
    expect(findDepartementCodeAt(48.117, -1.678)).toBe('35');
    expect(findDepartementCodeAt(47.658, -2.760)).toBe('56');
  });

  it('resolves every metropolitan prefecture', () => {
    Object.entries(prefectures).forEach(([code, prefecture]) => {
      expect(findDepartementCodeAt(prefecture.lat, prefecture.lon)).toBe(code);
    });
  });

  it('returns null for coordinates outside metropolitan France', () => {
    expect(findDepartementCodeAt(40.4168, -3.7038)).toBeNull();
  });
});
