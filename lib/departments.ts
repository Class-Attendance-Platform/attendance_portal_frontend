export interface DepartmentInfo {
  code: string;
  name: string;
  short: string;
  faculty: string;
}

export const DEFAULT_DEPARTMENT = 'COMPUTER_SCIENCE_AND_ENGINEERING';

export const HSTU_DEPARTMENTS: DepartmentInfo[] = [
  // Faculty of Computer Science and Engineering
  { code: 'COMPUTER_SCIENCE_AND_ENGINEERING', name: 'Computer Science and Engineering', short: 'CSE', faculty: 'Faculty of Computer Science and Engineering' },
  { code: 'ELECTRICAL_AND_ELECTRONIC_ENGINEERING', name: 'Electrical and Electronic Engineering', short: 'EEE', faculty: 'Faculty of Computer Science and Engineering' },
  { code: 'INFORMATION_AND_COMMUNICATION_TECHNOLOGY', name: 'Information and Communication Technology', short: 'ICT', faculty: 'Faculty of Computer Science and Engineering' },
  // Faculty of Engineering
  { code: 'AGRICULTURAL_AND_INDUSTRIAL_ENGINEERING', name: 'Agricultural and Industrial Engineering', short: 'AIE', faculty: 'Faculty of Engineering' },
  { code: 'FOOD_PROCESSING_AND_PRESERVATION', name: 'Food Processing and Preservation', short: 'FPP', faculty: 'Faculty of Engineering' },
  { code: 'FOOD_ENGINEERING_AND_TECHNOLOGY', name: 'Food Engineering and Technology', short: 'FET', faculty: 'Faculty of Engineering' },
  { code: 'FOOD_SCIENCE_AND_NUTRITION', name: 'Food Science and Nutrition', short: 'FSN', faculty: 'Faculty of Engineering' },
  { code: 'ARCHITECTURE', name: 'Architecture', short: 'ARC', faculty: 'Faculty of Engineering' },
  { code: 'CIVIL_ENGINEERING', name: 'Civil Engineering', short: 'CIE', faculty: 'Faculty of Engineering' },
  { code: 'MECHANICAL_ENGINEERING', name: 'Mechanical Engineering', short: 'MEE', faculty: 'Faculty of Engineering' },
  // Faculty of Agriculture
  { code: 'AGRONOMY', name: 'Agronomy', short: 'AGN', faculty: 'Faculty of Agriculture' },
  { code: 'HORTICULTURE', name: 'Horticulture', short: 'HRT', faculty: 'Faculty of Agriculture' },
  { code: 'SOIL_SCIENCE', name: 'Soil Science', short: 'SSC', faculty: 'Faculty of Agriculture' },
  { code: 'ENTOMOLOGY', name: 'Entomology', short: 'ENT', faculty: 'Faculty of Agriculture' },
  { code: 'PLANT_PATHOLOGY', name: 'Plant Pathology', short: 'PLP', faculty: 'Faculty of Agriculture' },
  { code: 'GENETICS_AND_PLANT_BREEDING', name: 'Genetics and Plant Breeding', short: 'GPB', faculty: 'Faculty of Agriculture' },
  { code: 'CROP_PHYSIOLOGY_AND_ECOLOGY', name: 'Crop Physiology and Ecology', short: 'CPE', faculty: 'Faculty of Agriculture' },
  { code: 'AGRICULTURAL_EXTENSION', name: 'Agricultural Extension', short: 'AEX', faculty: 'Faculty of Agriculture' },
  { code: 'AGRICULTURAL_CHEMISTRY', name: 'Agricultural Chemistry', short: 'ACH', faculty: 'Faculty of Agriculture' },
  { code: 'AGROFORESTRY_AND_ENVIRONMENT', name: 'Agroforestry and Environment', short: 'AGF', faculty: 'Faculty of Agriculture' },
  { code: 'BIOCHEMISTRY_AND_MOLECULAR_BIOLOGY', name: 'Biochemistry and Molecular Biology', short: 'BMB', faculty: 'Faculty of Agriculture' },
  // Faculty of Business Studies
  { code: 'ACCOUNTING', name: 'Accounting and Information Systems', short: 'AIS', faculty: 'Faculty of Business Studies' },
  { code: 'MANAGEMENT', name: 'Management', short: 'MGT', faculty: 'Faculty of Business Studies' },
  { code: 'FINANCE_AND_BANKING', name: 'Finance and Banking', short: 'FIN', faculty: 'Faculty of Business Studies' },
  { code: 'MARKETING', name: 'Marketing', short: 'MKT', faculty: 'Faculty of Business Studies' },
  // Faculty of Science
  { code: 'PHYSICS', name: 'Physics', short: 'PHY', faculty: 'Faculty of Science' },
  { code: 'CHEMISTRY', name: 'Chemistry', short: 'CHE', faculty: 'Faculty of Science' },
  { code: 'MATHEMATICS', name: 'Mathematics', short: 'MAT', faculty: 'Faculty of Science' },
  { code: 'STATISTICS', name: 'Statistics', short: 'STAT', faculty: 'Faculty of Science' },
  // Faculty of Fisheries
  { code: 'FISHERIES_BIOLOGY_AND_GENETICS', name: 'Fisheries Biology and Genetics', short: 'FBG', faculty: 'Faculty of Fisheries' },
  { code: 'AQUACULTURE', name: 'Aquaculture', short: 'AQC', faculty: 'Faculty of Fisheries' },
  { code: 'FISHERIES_MANAGEMENT', name: 'Fisheries Management', short: 'FM', faculty: 'Faculty of Fisheries' },
  { code: 'FISHERIES_TECHNOLOGY', name: 'Fisheries Technology', short: 'FT', faculty: 'Faculty of Fisheries' },
  // Faculty of Veterinary and Animal Science
  { code: 'ANATOMY_HISTOLOGY_AND_PHYSIOLOGY', name: 'Anatomy, Histology and Physiology', short: 'AHP', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'PATHOLOGY_AND_PARASITOLOGY', name: 'Pathology and Parasitology', short: 'PPS', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'MICROBIOLOGY_AND_PUBLIC_HEALTH', name: 'Microbiology and Public Health', short: 'MPH', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'PHARMACOLOGY_AND_TOXICOLOGY', name: 'Pharmacology and Toxicology', short: 'PTX', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'MEDICINE_SURGERY_AND_OBSTETRICS', name: 'Medicine, Surgery and Obstetrics', short: 'MSO', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'ANIMAL_SCIENCE_AND_NUTRITION', name: 'Animal Science and Nutrition', short: 'ASN', faculty: 'Faculty of Veterinary and Animal Science' },
  { code: 'DAIRY_AND_POULTRY_SCIENCE', name: 'Dairy and Poultry Science', short: 'DPS', faculty: 'Faculty of Veterinary and Animal Science' },
  // Faculty of Social Science and Humanities
  { code: 'ECONOMICS', name: 'Economics', short: 'ECN', faculty: 'Faculty of Social Science and Humanities' },
  { code: 'SOCIOLOGY', name: 'Sociology', short: 'SOC', faculty: 'Faculty of Social Science and Humanities' },
  { code: 'ENGLISH', name: 'English', short: 'ENG', faculty: 'Faculty of Social Science and Humanities' },
  { code: 'DEVELOPMENT_STUDIES', name: 'Development Studies', short: 'DS', faculty: 'Faculty of Social Science and Humanities' },
  { code: 'LAW', name: 'Law', short: 'LAW', faculty: 'Faculty of Social Science and Humanities' },
];

const BY_CODE = new Map(HSTU_DEPARTMENTS.map((dept) => [dept.code, dept]));

function humanizeCode(code: string): string {
  return code
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => (word === 'and' ? word : word[0].toUpperCase() + word.slice(1)))
    .join(' ');
}

export function departmentLabel(code?: string | null): string {
  if (!code) return 'Computer Science and Engineering';
  return BY_CODE.get(code)?.name ?? humanizeCode(code);
}

export function departmentShort(code?: string | null): string {
  if (!code) return 'CSE';
  return BY_CODE.get(code)?.short ?? humanizeCode(code);
}
