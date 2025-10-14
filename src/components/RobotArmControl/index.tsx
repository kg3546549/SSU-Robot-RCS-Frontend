import React, { useCallback, useEffect } from 'react';
import {
  Box,
  Heading,
  useColorModeValue,
} from '@chakra-ui/react';
import ControlPanel from './ControlPanel';
import { useRobotArm } from '../../hooks/useRobotArm';

interface RobotArmControlProps {
  robotId: string;
  isOnline: boolean;
  onSendCommand: (joints: number[], runTime: number) => void;
  currentAngles?: number[];
  onAnglesReceived?: (angles: number[]) => void;
}

const RobotArmControl: React.FC<RobotArmControlProps> = ({
  robotId,
  isOnline,
  onSendCommand,
  currentAngles,
}) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const { joints, speed, updateJoint, updateSpeed, updateAllJoints, resetToDefault } = useRobotArm();

  // 연결 시 현재 각도로 초기화
  useEffect(() => {
    if (currentAngles && currentAngles.length === 6) {
      updateAllJoints(currentAngles as [number, number, number, number, number, number]);
    }
  }, [currentAngles, updateAllJoints]);

  // 실시간 제어: 각도 변경 시 자동 전송
  const handleJointChange = useCallback((index: number, angle: number) => {
    if (!isOnline) return;

    updateJoint(index, angle);

    // 새로운 joints 배열 생성
    const newJoints = [...joints];
    newJoints[index] = Math.round(angle);

    // 즉시 전송
    onSendCommand(newJoints, speed);
  }, [isOnline, joints, speed, updateJoint, onSendCommand]);

  return (
    <Box
      bg={cardBg}
      p={6}
      borderRadius="lg"
      shadow="sm"
      opacity={isOnline ? 1 : 0.5}
      position="relative"
    >
      <Heading size="md" mb={4}>
        🦾 로봇팔 제어
      </Heading>

      {/* 컨트롤 패널 */}
      <Box maxW="600px" mx="auto">
        <ControlPanel
          joints={joints}
          speed={speed}
          onJointChange={handleJointChange}
          onSpeedChange={updateSpeed}
          onReset={resetToDefault}
          disabled={!isOnline}
        />
      </Box>

      {/* Offline overlay */}
      {!isOnline && (
        <Box
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          bg="blackAlpha.100"
          borderRadius="lg"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Heading size="md" color="gray.500">
            로봇을 먼저 연결하세요
          </Heading>
        </Box>
      )}
    </Box>
  );
};

export default RobotArmControl;
