package org.firstinspires.ftc.teamcode;

import com.qualcomm.robotcore.eventloop.opmode.LinearOpMode;
import com.qualcomm.robotcore.eventloop.opmode.TeleOp;
import com.qualcomm.robotcore.hardware.DcMotor;

@TeleOp(name="Haiku Drive TeleOp")
public class HaikuDriveTeleOp extends LinearOpMode {
    @Override public void runOpMode() throws InterruptedException {
        DcMotor left=hardwareMap.get(DcMotor.class,"left_drive");
        DcMotor right=hardwareMap.get(DcMotor.class,"right_drive");
        // Настрой направления моторов под механику своей команды.
        telemetry.addData("Status","Ready");
        telemetry.update();
        waitForStart();
        try {
            while(opModeIsActive()) {
                double forward=-gamepad1.left_stick_y;
                double turn=gamepad1.right_stick_x;
                double l=forward+turn, r=forward-turn;
                double scale=Math.max(1.0,Math.max(Math.abs(l),Math.abs(r)));
                left.setPower(l/scale);
                right.setPower(r/scale);
                telemetry.addData("Left / Right","%.2f / %.2f",l/scale,r/scale);
                telemetry.update();
                idle();
            }
        } finally {
            left.setPower(0);
            right.setPower(0);
        }
    }
}
