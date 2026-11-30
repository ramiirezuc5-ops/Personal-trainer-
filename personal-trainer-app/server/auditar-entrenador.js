import { connectDB, disconnectDB } from './src/config/db.js';

import {
  User,
  TrainerProfile,
  StudentProfile,
  Exercise,
  Routine,
  WorkoutLog,
  ProgressMeasurement,
  Appointment,
  MembershipPlan,
  Membership,
  Payment,
  Notification,
  AuthToken
} from './src/models/index.js';

const email = 'naiaramailenpatino@gmail.com.ar';

async function main() {
  // await mongoose.connect(process.env.MONGODB_URI);

  await connectDB();
  try {
    const user = await User.findOne({ email })
      .select('_id name email role status');

    if (!user) {
      console.log('No se encontró la cuenta:', email);
      return;
    }

    const id = user._id;

    console.log('\nENTRENADOR:');
    console.log(user.toObject());

    const students = await StudentProfile.find({ trainer: id }).select('user');
    const studentUserIds = students.map(student => student.user);

    const collections = {
      TrainerProfile: TrainerProfile,
      StudentProfile: StudentProfile,
      Exercise: Exercise,
      Routine: Routine,
      WorkoutLog: WorkoutLog,
      ProgressMeasurement: ProgressMeasurement,
      Appointment: Appointment,
      MembershipPlan: MembershipPlan,
      Membership: Membership,
      Payment: Payment,
      Notification: Notification,
      AuthToken: AuthToken
    };

    console.log('\nREGISTROS ENCONTRADOS:');

    for (const [name, Model] of Object.entries(collections)) {
      let filter = {};

      if (name === 'TrainerProfile') {
        filter = { user: id };
      } else if (name === 'Notification') {
        filter = { user: id };
      } else if (name === 'AuthToken') {
        filter = { user: { $in: [id, ...studentUserIds] } };
      } else {
        filter = { trainer: id };
      }

      const count = await Model.countDocuments(filter);
      console.log(`${name}: ${count}`);
    }

    console.log('\nAlumnos vinculados:', students.length);

  } finally {
    await disconnectDB();
  }
}

main().catch(error => {
  console.error('Error:', error.message);
  process.exitCode = 1;
});