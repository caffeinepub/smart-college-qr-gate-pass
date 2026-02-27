import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Random "mo:core/Random";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module Student {
    public type Student = {
      id : Text;
      name : Text;
      rollNumber : Text;
      department : Text;
      photoUrl : Text;
      isActive : Bool;
    };

    public func compareByName(student1 : Student, student2 : Student) : Order.Order {
      Text.compare(student1.name, student2.name);
    };
  };

  module Watchman {
    public type Watchman = {
      id : Text;
      username : Text;
      password : Text;
      name : Text;
    };

    public func compareByName(watchman1 : Watchman, watchman2 : Watchman) : Order.Order {
      Text.compare(watchman1.name, watchman2.name);
    };
  };

  module QrToken {
    public type QrToken = {
      token : Text;
      studentId : Text;
      expireTime : Time.Time;
    };

    public func compareByExpireTime(token1 : QrToken, token2 : QrToken) : Order.Order {
      if (token1.expireTime < token2.expireTime) {
        #less;
      } else if (token1.expireTime > token2.expireTime) {
        #greater;
      } else {
        #equal;
      };
    };
  };

  module ActivityLog {
    public type ActivityLog = {
      studentId : Text;
      watchmanId : Text;
      timestamp : Time.Time;
      result : Text;
    };

    public func compareByTimestamp(log1 : ActivityLog, log2 : ActivityLog) : Order.Order {
      if (log1.timestamp < log2.timestamp) {
        #less;
      } else if (log1.timestamp > log2.timestamp) {
        #greater;
      } else {
        #equal;
      };
    };
  };

  public type UserProfile = {
    name : Text;
    role : Text; // "admin", "watchman", or "student"
    userId : Text; // studentId or watchmanId
  };

  // State variables
  let students = Map.empty<Text, Student.Student>();
  let watchmen = Map.empty<Text, Watchman.Watchman>();
  let qrTokens = Map.empty<Text, QrToken.QrToken>();
  let activityLogs = Map.empty<Nat, ActivityLog.ActivityLog>();
  var logCounter = 0;
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Student management (admin only)
  public shared ({ caller }) func addStudent(student : Student.Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add students");
    };
    students.add(student.id, student);
  };

  public shared ({ caller }) func editStudent(student : Student.Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can edit students");
    };
    students.add(student.id, student);
  };

  public shared ({ caller }) func deleteStudent(id : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    students.remove(id);
  };

  public query ({ caller }) func getStudents() : async [Student.Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view students");
    };
    students.values().toArray().sort(Student.compareByName);
  };

  public query ({ caller }) func getStudent(id : Text) : async ?Student.Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view student details");
    };
    students.get(id);
  };

  // Watchman management (admin only)
  public shared ({ caller }) func addWatchman(watchman : Watchman.Watchman) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add watchmen");
    };
    watchmen.add(watchman.id, watchman);
  };

  public shared ({ caller }) func editWatchman(watchman : Watchman.Watchman) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can edit watchmen");
    };
    watchmen.add(watchman.id, watchman);
  };

  public shared ({ caller }) func deleteWatchman(id : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete watchmen");
    };
    watchmen.remove(id);
  };

  public query ({ caller }) func getWatchmen() : async [Watchman.Watchman] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view watchmen");
    };
    watchmen.values().toArray().sort(Watchman.compareByName);
  };

  public query ({ caller }) func getWatchman(id : Text) : async ?Watchman.Watchman {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view watchman details");
    };
    watchmen.get(id);
  };

  // Generate dynamic QR token for student (authenticated users only)
  public shared ({ caller }) func generateQrToken(studentId : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can generate QR tokens");
    };

    switch (students.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) {
        if (not student.isActive) {
          Runtime.trap("Student is not active");
        };

        let random = Random.crypto();
        let nanoTime = Time.now() % 1_000_000_000;
        let randomPart = await* random.nat64();

        let tokenText = studentId # "." # nanoTime.toText() # "." # randomPart.toText();
        let expireTime = Time.now() + (30 * 1_000_000_000);

        let qrToken : QrToken.QrToken = {
          token = tokenText;
          studentId;
          expireTime;
        };

        qrTokens.add(tokenText, qrToken);
        tokenText;
      };
    };
  };

  // Validate QR token (authenticated users only - watchmen and admins)
  public shared ({ caller }) func validateQrToken(watchmanId : Text, token : Text) : async Student.Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can validate QR tokens");
    };

    switch (qrTokens.get(token)) {
      case (null) {
        addActivityLog("", watchmanId, "Denied");
        Runtime.trap("Invalid QR token");
      };
      case (?qrToken) {
        if (Time.now() > qrToken.expireTime) {
          addActivityLog(qrToken.studentId, watchmanId, "Denied");
          Runtime.trap("QR token expired");
        };

        switch (students.get(qrToken.studentId)) {
          case (null) {
            addActivityLog(qrToken.studentId, watchmanId, "Denied");
            Runtime.trap("Student not found");
          };
          case (?student) {
            addActivityLog(qrToken.studentId, watchmanId, "Granted");
            student;
          };
        };
      };
    };
  };

  // Add activity log entry
  func addActivityLog(studentId : Text, watchmanId : Text, result : Text) {
    let log : ActivityLog.ActivityLog = {
      studentId;
      watchmanId;
      timestamp = Time.now();
      result;
    };
    activityLogs.add(logCounter, log);
    logCounter += 1;
  };

  // Get all activity logs (authenticated users only - watchmen and admins)
  public query ({ caller }) func getActivityLogs() : async [ActivityLog.ActivityLog] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only watchmen and admins can view activity logs");
    };
    activityLogs.values().toArray().sort(ActivityLog.compareByTimestamp);
  };

  // Export logs as CSV data (admin only)
  public query ({ caller }) func exportCsvLogs() : async Text {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can export logs");
    };

    let logs = activityLogs.values().toArray().sort(ActivityLog.compareByTimestamp);

    let csvHeader = "StudentId,WatchmanId,Timestamp,Result\n";
    let csvRows = logs.foldLeft("", func(acc, log) { if (acc == "") { log.studentId # "," # log.watchmanId # "," # log.timestamp.toText() # "," # log.result } else { acc # "\n" # log.studentId # "," # log.watchmanId # "," # log.timestamp.toText() # "," # log.result } });
    csvHeader # csvRows;
  };
};
