import com.qualcomm.robotcore.eventloop.opmode.LinearOpMode;
import com.qualcomm.robotcore.eventloop.opmode.TeleOp;
import com.qualcomm.robotcore.hardware.DcMotor;

@TeleOp(name = "Haiku First TeleOp")
public class HaikuFirstTeleOp extends LinearOpMode {
    @Override
    public void runOpMode() throws InterruptedException {
        DcMotor drive = hardwareMap.get(DcMotor.class, "drive");
        telemetry.addData("Status", "Ready");
        telemetry.update();
        waitForStart();
        try {
            while (opModeIsActive()) {
                double power = -gamepad1.left_stick_y;
                drive.setPower(power);
                telemetry.addData("Power", power);
                telemetry.update();
                idle();
            }
        } finally {
            drive.setPower(0);
        }
    }
}
