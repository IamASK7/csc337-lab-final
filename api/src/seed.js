// Seed data for Variant 0: A = lab equipment (with a quantity), B = loan.
// Test users from the exam paper: student1 / pass1234 and staff1 / pass1234.
const HASH = '$2b$10$gqbKsQC0VnjKMlFb5/5KjOvduLrzbL3UbkaDkpN6DsE8.FXlQbpTe'; // bcrypt of "pass1234"

export const users = [
  { id: 'u-1', username: 'student1', name: 'Student One', role: 'student', passwordHash: HASH },
  { id: 'u-2', username: 'student2', name: 'Student Two', role: 'student', passwordHash: HASH },
  { id: 'u-3', username: 'staff1', name: 'Lab Staff', role: 'staff', passwordHash: HASH },
];

const item = (id, name, category, location, totalUnits, description) =>
  ({ id, name, category, location, totalUnits, availableUnits: totalUnits, description });

export function seedResources() {
  return [
    item('eq-101', 'Arduino Uno R3 Kit', 'Microcontrollers', 'Embedded Lab, Room 12', 10, 'Board, USB cable, breadboard and jumper wires.'),
    item('eq-102', 'Raspberry Pi 4 (4 GB)', 'Microcontrollers', 'Embedded Lab, Room 12', 6, 'With 32 GB microSD card, power supply and case.'),
    item('eq-103', 'Digital Multimeter', 'Measurement', 'Electronics Lab, Room 7', 15, 'Fluke 115 true-RMS multimeter with test leads.'),
    item('eq-104', 'Oscilloscope (2 channel)', 'Measurement', 'Electronics Lab, Room 7', 3, 'Rigol DS1102Z-E, 100 MHz, with two probes.'),
    item('eq-105', 'Logic Analyzer', 'Measurement', 'Electronics Lab, Room 7', 4, '8-channel USB logic analyzer for I2C, SPI and UART.'),
    item('eq-106', 'Soldering Station', 'Tools', 'Workshop, Room 3', 8, 'Temperature-controlled station with stand and tips.'),
    item('eq-107', 'VR Headset (Meta Quest 3)', 'Computing', 'Graphics Lab, Room 21', 2, 'For HCI and graphics projects. Charger included.'),
    item('eq-108', 'Graphics Tablet', 'Computing', 'Graphics Lab, Room 21', 5, 'Wacom Intuos Medium with pen.'),
    item('eq-109', 'DSLR Camera', 'Media', 'Media Room, Room 30', 2, 'Canon EOS 250D with 18-55 mm lens and 64 GB card.'),
    item('eq-110', 'Portable Projector', 'Media', 'Media Room, Room 30', 3, 'Epson 3LCD, HDMI, with carry bag.'),
    item('eq-111', 'Sensor Kit (37 in 1)', 'Microcontrollers', 'Embedded Lab, Room 12', 12, 'Temperature, ultrasonic, IR, sound and more.'),
    item('eq-112', 'Bench Power Supply', 'Tools', 'Workshop, Room 3', 1, '0 to 30 V, 0 to 5 A adjustable supply.'),
  ];
}
